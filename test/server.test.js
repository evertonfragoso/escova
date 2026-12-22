import { test, after, describe } from 'node:test'
import assert from 'node:assert/strict'
import { io as connect } from 'socket.io-client'
import { createServer } from '../server/index.js'
import Accounts from '../server/Accounts.js'
import RoomManager from '../server/RoomManager.js'
import { EVENTS } from '../shared/protocol.js'

const seeded = seed => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const accountsDb = new Accounts()
const { server, io } = createServer({
  accounts: accountsDb,
  rooms: new RoomManager({
    rng: seeded(11),
    graceMs: 60_000,
    turnTimeoutMs: 300
  })
})

const PASSWORD = 'correct horse'

await new Promise(resolve => server.listen(0, resolve))
const url = `http://localhost:${server.address().port}`
const clients = []

after(() => {
  clients.forEach(c => c.disconnect())
  io.close()
  server.close()
})

// Records the latest state each socket received, so no broadcast can be missed
function client () {
  const s = connect(url, { transports: ['websocket'], forceNew: true })
  s.rooms = []
  s.latest = null
  s.on(EVENTS.ROOMS_PUBLIC, l => { s.rooms = l })
  s.on(EVENTS.ROOM_STATE, st => { s.latest = st })
  clients.push(s)
  return new Promise(resolve => s.on('connect', () => resolve(s)))
}

const emit = (s, event, payload) => new Promise(resolve => s.emit(event, payload, resolve))

async function waitFor (fn, ms = 2000) {
  const start = Date.now()
  while (!fn()) {
    if (Date.now() - start > ms) throw new Error('timed out waiting')
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

const readyUp = (...sockets) => Promise.all(sockets.map(s => emit(s, EVENTS.ROOM_READY, { ready: true })))

describe('socket server', () => {
  test('4 players join, game auto-starts, each sees only their own hand', async () => {
    const sockets = await Promise.all([client(), client(), client(), client()])
    const { roomId } = await emit(sockets[0], EVENTS.ROOM_CREATE, { capacity: 4 })

    const names = ['Ana', 'Bruno', 'Caio', 'Dani']
    for (let i = 0; i < 4; i++) {
      const res = await emit(sockets[i], EVENTS.ROOM_JOIN, { roomId, name: names[i] })
      assert.equal(res.ok, true)
    }

    await readyUp(...sockets)
    await waitFor(() => sockets.every(s => s.latest?.started))

    const host = sockets[0]
    const view = host.latest
    assert.equal(view.you, 'p1')
    assert.equal(view.round.players.find(p => p.id === 'p1').hand.length, 3)
    for (const p of view.round.players.filter(p => p.id !== 'p1')) {
      assert.equal(p.hand, undefined)
    }
    assert.deepEqual(view.players.map(p => p.team), ['A', 'B', 'A', 'B'])
  })

  test('play out of turn returns an error ack', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })

    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    const notUp = a.latest.round.currentPlayerId === 'p1' ? b : a
    const card = notUp.latest.round.players.find(p => p.id === notUp.latest.you).hand[0].id
    const res = await emit(notUp, EVENTS.GAME_PLAY, { cardId: card, tableCardIds: [] })
    assert.equal(res.ok, false)
    assert.match(res.error, /turn/)
  })

  test('invalid payload is rejected', async () => {
    const a = await client()
    const res = await emit(a, EVENTS.ROOM_CREATE, { capacity: 3 })
    assert.equal(res.ok, false)
    assert.equal(res.error, 'Invalid payload')
  })

  test('mid-game drop keeps the seat; reconnect with the token restores the same hand', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    const joinA = await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })

    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    const handBefore = a.latest.round.players.find(p => p.id === joinA.seatId).hand.map(c => c.id)

    a.disconnect()
    await waitFor(() => b.latest.players.find(p => p.id === 'p1').connected === false)

    const a2 = await client()
    const res = await emit(a2, EVENTS.ROOM_RECONNECT, { roomId, token: joinA.playerId })
    assert.equal(res.ok, true)
    assert.equal(res.seatId, 'p1')

    await waitFor(() => a2.latest?.you === 'p1')
    const handAfter = a2.latest.round.players.find(p => p.id === 'p1').hand.map(c => c.id)
    assert.deepEqual(handAfter, handBefore)
    await waitFor(() => b.latest.players.find(p => p.id === 'p1').connected === true)
  })

  test('a replaced socket cannot act on or leave its reclaimed seat', async () => {
    const old = await client()
    const b = await client()
    const { roomId } = await emit(old, EVENTS.ROOM_CREATE, { capacity: 2 })
    const joined = await emit(old, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })

    await readyUp(old, b)
    await waitFor(() => old.latest?.started && b.latest?.started)

    const replacement = await client()
    const resumed = await emit(replacement, EVENTS.ROOM_RECONNECT, { roomId, token: joined.playerId })
    assert.equal(resumed.ok, true)
    await waitFor(() => replacement.latest?.you === 'p1')

    const card = old.latest.round.players.find(p => p.id === 'p1').hand[0].id
    const stalePlay = await emit(old, EVENTS.GAME_PLAY, { cardId: card, tableCardIds: [] })
    assert.equal(stalePlay.ok, false)
    assert.match(stalePlay.error, /no longer active/)

    const staleLeave = await emit(old, EVENTS.ROOM_LEAVE, {})
    assert.equal(staleLeave.ok, false)
    assert.match(staleLeave.error, /no longer active/)
    assert.equal(replacement.latest.players.some(p => p.id === 'p1'), true)
    assert.equal(replacement.latest.players.find(p => p.id === 'p1').connected, true)
  })

  test('reconnect with an unknown token is rejected', async () => {
    const a = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    const b = await client()
    const res = await emit(b, EVENTS.ROOM_RECONNECT, { roomId, token: 'not-a-real-token' })
    assert.equal(res.ok, false)
    assert.match(res.error, /Unknown player token/)
  })

  test('a public room is listed to idle sockets and unlisted once it is full', async () => {
    const host = await client()
    const watcher = await client()
    const { roomId } = await emit(host, EVENTS.ROOM_CREATE, { capacity: 2, visibility: 'public' })
    await emit(host, EVENTS.ROOM_JOIN, { roomId, name: 'Host' })
    await waitFor(() => watcher.rooms.some(r => r.id === roomId))
    assert.equal(watcher.rooms.find(r => r.id === roomId).host, 'Host')

    const guest = await client()
    await emit(guest, EVENTS.ROOM_JOIN, { roomId, name: 'Guest' })
    await waitFor(() => !watcher.rooms.some(r => r.id === roomId))
  })

  test('a public game whose seat on turn never returns is abandoned; the rest go back to the lobby', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2, visibility: 'public' })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })

    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    const abandoned = new Promise(resolve => b.once(EVENTS.ROOM_ABANDONED, resolve))
    a.disconnect() // p1 is on turn in round 1
    assert.deepEqual((await abandoned).names, ['A'])
    await waitFor(() => b.latest.started === false)
  })

  test('another player can pause the countdown for a dropped seat', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2, visibility: 'public' })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })

    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    a.disconnect() // p1 is on turn in round 1
    await waitFor(() => b.latest.stall)
    assert.equal((await emit(b, EVENTS.GAME_PAUSE, { paused: true })).ok, true)
    await waitFor(() => b.latest.stall?.paused === true)
    await new Promise(resolve => setTimeout(resolve, 500))
    assert.equal(b.latest.started, true)

    await emit(b, EVENTS.GAME_PAUSE, { paused: false })
    await waitFor(() => b.latest.started === false)
  })

  test('lobby: swap, team and ready travel over the socket', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })
    await waitFor(() => a.latest?.players.length === 2)
    assert.deepEqual(a.latest.players.map(p => p.team), ['A', 'B'])

    assert.equal((await emit(a, EVENTS.ROOM_SWAP, { seatId: 'p2' })).ok, true)
    await waitFor(() => b.latest.swap.incoming.includes('p1'))
    assert.equal((await emit(b, EVENTS.ROOM_SWAP_REPLY, { seatId: 'p1', accept: true })).ok, true)
    await waitFor(() => a.latest.players.find(p => p.id === 'p1').team === 'B')

    await readyUp(a, b)
    await waitFor(() => a.latest.started && b.latest.started)
  })

  test('a signed-in player is named by the account and gets the seat back on a new connection', async () => {
    const a = await client()
    const b = await client()
    assert.equal((await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta1', password: PASSWORD })).ok, true)
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    assert.equal((await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'ignored' })).ok, true)
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'Bruno' })
    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)
    assert.equal(a.latest.players.find(p => p.id === 'p1').name, 'Conta1')

    a.disconnect()
    await waitFor(() => b.latest.players.find(p => p.id === 'p1').connected === false)

    const a2 = await client()
    const res = await emit(a2, EVENTS.ACCOUNT_LOGIN, { username: 'conta1', password: PASSWORD })
    assert.equal(res.ok, true)
    assert.equal(res.rejoined.roomId, roomId)
    await waitFor(() => a2.latest?.you === 'p1')
    await waitFor(() => b.latest.players.find(p => p.id === 'p1').connected === true)
  })

  test('a guest cannot take a registered username', async () => {
    const a = await client()
    const b = await client()
    await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta2', password: PASSWORD })
    const { roomId } = await emit(b, EVENTS.ROOM_CREATE, { capacity: 2 })
    const res = await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'conta2' })
    assert.equal(res.ok, false)
    assert.match(res.error, /belongs to an account/)
  })

  test('history needs a signed-in socket', async () => {
    const a = await client()
    assert.equal((await emit(a, EVENTS.ACCOUNT_HISTORY, {})).ok, false)
    await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta3', password: PASSWORD })
    const res = await emit(a, EVENTS.ACCOUNT_HISTORY, {})
    assert.deepEqual(res.stats, { played: 0, won: 0, lost: 0, abandoned: 0 })
  })

  test('an abandoned game lands in the history of the account that was in it', async () => {
    const a = await client()
    const b = await client()
    const { token } = await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta4', password: PASSWORD })
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2, visibility: 'public' })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'x' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })
    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    a.disconnect() // p1 is on turn in round 1
    const id = accountsDb.resume(token).id
    await waitFor(() => accountsDb.historyFor(id).stats.abandoned === 1)
  })

  test('account preferences are saved and come back on the next sign-in', async () => {
    const a = await client()
    const registered = await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta5', password: PASSWORD })
    assert.deepEqual(registered.preferences, {})
    assert.equal((await emit(a, EVENTS.ACCOUNT_PREFERENCES, { deckStyle: 'spanish' })).preferences.deckStyle, 'spanish')
    assert.equal((await emit(a, EVENTS.ACCOUNT_PREFERENCES, { deckStyle: 'klingon' })).ok, false)

    const b = await client()
    const login = await emit(b, EVENTS.ACCOUNT_LOGIN, { username: 'conta5', password: PASSWORD })
    assert.equal(login.preferences.deckStyle, 'spanish')

    const guest = await client()
    assert.equal((await emit(guest, EVENTS.ACCOUNT_PREFERENCES, { deckStyle: 'french' })).ok, false)
  })

  test('a bot plays automatically after a human move', async () => {
    const a = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })

    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'Ana' })
    assert.equal(
      (await emit(a, EVENTS.ROOM_BOT_ADD, { team: 'B', difficulty: 'easy' })).ok,
      true
    )

    await emit(a, EVENTS.ROOM_READY, { ready: true })
    await waitFor(() => a.latest?.started)

    const hand = a.latest.round.players.find(p => p.id === 'p1').hand
    assert.equal(a.latest.round.currentPlayerId, 'p1')

    const result = await emit(a, EVENTS.GAME_PLAY, {
      cardId: hand[0].id,
      tableCardIds: []
    })

    assert.equal(result.ok, true)

    await waitFor(() =>
      a.latest.round.currentPlayerId === 'p1' &&
      a.latest.round.players.find(p => p.id === 'p2').handSize === 2
    )
  })

  test('a bot waits for an abandonment poll to finish', async () => {
    const [a, b, c] = await Promise.all([client(), client(), client()])
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 4 })

    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'Ana' })
    await emit(a, EVENTS.ROOM_BOT_ADD, { team: 'B', difficulty: 'easy' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'Bruno' })
    await emit(c, EVENTS.ROOM_JOIN, { roomId, name: 'Caio' })

    await readyUp(a, b, c)
    await waitFor(() => a.latest?.started)

    c.disconnect()
    await waitFor(() => a.latest.players.find(p => p.id === 'p4').connected === false)

    assert.equal((await emit(a, EVENTS.GAME_ABANDON_PROPOSE, {})).ok, true)
    assert.deepEqual(a.latest.abandonPoll.waiting, ['p3'])

    const hand = a.latest.round.players.find(p => p.id === 'p1').hand

    assert.equal((await emit(a, EVENTS.GAME_PLAY, {
      cardId: hand[0].id,
      tableCardIds: []
    })).ok, true)

    await waitFor(() => a.latest.round.currentPlayerId === 'p2')

    assert.equal(
      a.latest.round.players.find(p => p.id === 'p2').handSize,
      3,
      'bot must wait while the poll is pending'
    )

    assert.equal((await emit(a, EVENTS.GAME_ABANDON_CANCEL, {})).ok, true)

    await waitFor(() =>
      a.latest.round.currentPlayerId === 'p3' &&
      a.latest.round.players.find(p => p.id === 'p2').handSize === 2
    )
  })
})

describe('leaving a game', () => {
  test('a forfeit ends the game for everyone and lands in the history as a flagged loss', async () => {
    const a = await client()
    const b = await client()
    await emit(a, EVENTS.ACCOUNT_REGISTER, { username: 'Conta6', password: PASSWORD })
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'x' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'Bruno' })
    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)

    assert.equal((await emit(a, EVENTS.GAME_FORFEIT, {})).ok, true)
    await waitFor(() => a.latest.winner === 'B' && b.latest.winner === 'B')
    assert.deepEqual(b.latest.forfeit, { seatId: 'p1', team: 'A' })

    const res = await emit(a, EVENTS.ACCOUNT_HISTORY, {})
    assert.deepEqual(res.stats, { played: 1, won: 0, lost: 1, abandoned: 0 })
    assert.deepEqual([res.games[0].result, res.games[0].forfeit], ['lost', true])
  })

  test('nothing can be played after a forfeit', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })
    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)
    await emit(b, EVENTS.GAME_FORFEIT, {})
    await waitFor(() => a.latest.winner === 'A')

    const turn = a.latest.round.currentPlayerId === 'p1' ? a : b
    const card = turn.latest.round.players.find(p => p.id === turn.latest.you).hand[0].id
    const res = await emit(turn, EVENTS.GAME_PLAY, { cardId: card, tableCardIds: [] })
    assert.equal(res.ok, false)
    assert.match(res.error, /over/)
  })

  test('connected players vote to end a game that an offline player is holding up', async () => {
    const sockets = await Promise.all([client(), client(), client(), client()])
    const [a, b, c, d] = sockets
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 4 })
    for (const [i, s] of sockets.entries()) await emit(s, EVENTS.ROOM_JOIN, { roomId, name: `P${i + 1}` })
    await readyUp(...sockets)
    await waitFor(() => sockets.every(s => s.latest?.started))

    assert.equal((await emit(a, EVENTS.GAME_ABANDON_PROPOSE, {})).ok, false, 'nobody is offline yet')
    d.disconnect()
    await waitFor(() => a.latest.players.find(p => p.id === 'p4').connected === false)

    const abandoned = new Promise(resolve => a.once(EVENTS.ROOM_ABANDONED, resolve))
    assert.equal((await emit(a, EVENTS.GAME_ABANDON_PROPOSE, {})).ok, true)
    await waitFor(() => b.latest.abandonPoll?.by === 'p1')
    assert.deepEqual(b.latest.abandonPoll.waiting, ['p2', 'p3'])

    assert.equal((await emit(b, EVENTS.GAME_ABANDON_VOTE, { agree: true })).ok, true)
    assert.equal(a.latest.started, true, 'p3 has not voted')
    assert.equal((await emit(c, EVENTS.GAME_ABANDON_VOTE, { agree: true })).ok, true)

    const result = await abandoned
    assert.deepEqual([result.names, result.reason], [['P4'], 'vote'])
    await waitFor(() => a.latest.started === false && c.latest.started === false)
  })

  test('one no keeps the game running and the declined vote can be dismissed', async () => {
    const sockets = await Promise.all([client(), client(), client(), client()])
    const [a, b, , d] = sockets
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 4 })
    for (const [i, s] of sockets.entries()) await emit(s, EVENTS.ROOM_JOIN, { roomId, name: `P${i + 1}` })
    await readyUp(...sockets)
    await waitFor(() => sockets.every(s => s.latest?.started))
    d.disconnect()
    await waitFor(() => a.latest.players.find(p => p.id === 'p4').connected === false)

    await emit(a, EVENTS.GAME_ABANDON_PROPOSE, {})
    await emit(b, EVENTS.GAME_ABANDON_VOTE, { agree: false })
    await waitFor(() => a.latest.abandonPoll?.status === 'declined')
    assert.equal(a.latest.abandonPoll.declinedBy, 'p2')
    assert.equal(a.latest.started, true)

    assert.equal((await emit(a, EVENTS.GAME_ABANDON_CANCEL, {})).ok, true)
    await waitFor(() => a.latest.abandonPoll === null)
  })

  test('a lone connected player ends the game at once', async () => {
    const a = await client()
    const b = await client()
    const { roomId } = await emit(a, EVENTS.ROOM_CREATE, { capacity: 2 })
    await emit(a, EVENTS.ROOM_JOIN, { roomId, name: 'A' })
    await emit(b, EVENTS.ROOM_JOIN, { roomId, name: 'B' })
    await readyUp(a, b)
    await waitFor(() => a.latest?.started && b.latest?.started)
    b.disconnect()
    await waitFor(() => a.latest.players.find(p => p.id === 'p2').connected === false)

    await emit(a, EVENTS.GAME_ABANDON_PROPOSE, {})
    await waitFor(() => a.latest.started === false)
  })
})
