import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { startRoom } from './helpers.js'
import Room from '../server/Room.js'
import RoomManager from '../server/RoomManager.js'
import { PLAYER_COUNTS } from '../shared/constants.js'

const seeded = seed => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

describe('Room', () => {
  test('rejects capacities outside PLAYER_COUNTS', () => {
    assert.throws(() => new Room('r', 3), new RegExp(PLAYER_COUNTS.join(' or ')))
  })

  test('room of 2 starts when it is full and both seats are ready', () => {
    const room = new Room('r', 2, { rng: seeded(1) })
    room.join('Ana', 's1')
    room.join('Bruno', 's2')
    assert.equal(room.started, false)
    room.setReady('p1', true)
    assert.equal(room.started, false)
    room.setReady('p2', true)
    assert.equal(room.started, true)
  })

  test('room of 4 starts when full and ready; seats alternate teams A,B,A,B', () => {
    const room = new Room('r', 4, { rng: seeded(2) })
    ;['a', 'b', 'c', 'd'].forEach((n, i) => room.join(n, `s${i}`))
    assert.equal(room.started, false)
    startRoom(room)
    assert.equal(room.started, true)
    assert.deepEqual(room.players.map(p => p.id), ['p1', 'p2', 'p3', 'p4'])
    assert.deepEqual(room.players.map(p => p.team), ['A', 'B', 'A', 'B'])
  })

  test('cannot join a full or started room', () => {
    const room = new Room('r', 2, { rng: seeded(3) })
    room.join('A', 's1')
    room.join('B', 's2')
    assert.throws(() => room.join('C', 's3'), /started|full/)
  })

  test('lobby leave frees the seat and invalidates its token', () => {
    const room = new Room('r', 4, { rng: seeded(5) })
    const { seatId, token } = room.join('A', 's1')
    room.removePlayer(seatId)
    assert.equal(room.players.length, 0)
    assert.throws(() => room.reconnect(token, 's2'), /Unknown player token/)
  })

  test('play before start is rejected', () => {
    const room = new Room('r', 2, { rng: seeded(6) })
    room.join('A', 's1')
    assert.throws(() => room.play('p1', 'K-clubs'), /not started/)
  })

  test('each new round starts with the next seat after all players dismiss the round dialog', () => {
    const room = new Room('r', 2, { rng: seeded(7) })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    const first = room.game.round
    while (!first.isOver) {
      const p = room.game.round.currentPlayer
      room.play(p.id, p.hand[0].id, [])
    }

    assert.equal(room.stateFor('p1').waitingNextRound, true)
    assert.equal(room.game.round, first)

    room.setRoundReady('p1')
    assert.equal(room.stateFor('p1').waitingNextRound, true)
    assert.equal(room.game.round, first)

    room.setRoundReady('p2')
    assert.equal(room.stateFor('p1').waitingNextRound, false)
    assert.equal(room.game.round.currentPlayer.id, 'p2')
    assert.equal(room.game.round.isOver, false)
  })

  test('stateFor shows your own hand, hides others, and reports your seat', () => {
    const room = new Room('r', 2, { rng: seeded(8) })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    const view = room.stateFor('p1')
    assert.equal(view.you, 'p1')
    assert.equal(view.round.players.find(p => p.id === 'p1').hand.length, 3)
    assert.equal(view.round.players.find(p => p.id === 'p2').hand, undefined)
  })

  test('detach returns the dropped seat; the seat stays in the game', () => {
    const room = new Room('r', 2, { rng: seeded(9) })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    assert.equal(room.detach('s2'), 'p2')
    assert.equal(room.started, true)
    assert.equal(room.players.length, 2)
    assert.equal(room.stateFor('p1').players.find(p => p.id === 'p2').connected, false)
  })

  test('reconnect rebinds the same seat to a new socket and replaces the old one', () => {
    const room = new Room('r', 2, { rng: seeded(10) })
    const { token } = room.join('A', 's1')
    room.join('B', 's2')
    room.detach('s1')
    assert.equal(room.reconnect(token, 's9'), 'p1')
    assert.equal(room.socketIdOf('p1'), 's9')
    assert.equal(room.detach('s1'), null, 'stale socket must not drop the seat')
  })

  test('a mid-game seat keeps its hand across a disconnect and reconnect', () => {
    const room = new Room('r', 2, { rng: seeded(12) })
    const { token } = room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    const handBefore = room.game.round.players[0].hand.map(c => c.id)
    room.detach('s1')
    room.reconnect(token, 's7')
    const handAfter = room.stateFor('p1').round.players.find(p => p.id === 'p1').hand.map(c => c.id)
    assert.deepEqual(handAfter, handBefore)
  })

  test('custom target score reaches the game and the state; out of range is rejected', () => {
    const room = new Room('r', 2, { rng: seeded(1), targetScore: 21 })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    assert.equal(room.game.targetScore, 21)
    assert.equal(room.stateFor('p1').targetScore, 21)
    assert.throws(() => new Room('r', 2, { targetScore: 10 }), /Target score/)
    assert.throws(() => new Room('r', 2, { targetScore: 100 }), /Target score/)
  })

  test('rejects an unknown visibility', () => {
    assert.throws(() => new Room('r', 2, { visibility: 'secret' }), /Visibility/)
  })

  test('a public game is stalled only while the seat on turn is offline', () => {
    const room = new Room('r', 2, { rng: seeded(20), visibility: 'public' })
    room.join('A', 's1') // p1 starts round 1
    room.join('B', 's2')
    startRoom(room)
    assert.equal(room.isStalled, false)
    room.detach('s2') // not on turn
    assert.equal(room.isStalled, false)
    room.reconnect(room.tokens.keys().next().value, 's1b')
    room.detach('s1b') // on turn
    assert.equal(room.isStalled, true)
    assert.equal(room.stalledSeat.id, 'p1')
  })

  test('a private game is never stalled', () => {
    const room = new Room('r', 2, { rng: seeded(21) })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    room.detach('s1')
    assert.equal(room.isStalled, false)
  })

  test('abandon drops every offline seat and reopens the room as a lobby', () => {
    const room = new Room('r', 2, { rng: seeded(22), visibility: 'public' })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    room.detach('s1')
    const dropped = room.abandon()
    assert.deepEqual(dropped, { seatIds: ['p1'], names: ['A'] })
    assert.equal(room.started, false)
    assert.deepEqual(room.players.map(p => p.id), ['p2'])
    assert.equal(room.isListed, true)
    assert.throws(() => room.abandon(), /not stalled/)
  })

  test('an account holds one seat per room and is found by seatOfAccount', () => {
    const room = new Room('r', 4)
    room.join('Ana', 's1', 7)
    assert.equal(room.seatOfAccount(7), 'p1')
    assert.throws(() => room.join('Ana2', 's2', 7), /already seated/)
    room.removePlayer('p1')
    assert.equal(room.seatOfAccount(7), null)
  })

  test('gameRecord snapshots seats, accounts and points', () => {
    const room = new Room('r', 2, { rng: seeded(40) })
    room.join('A', 's1', 7)
    room.join('B', 's2')
    startRoom(room)
    const record = room.gameRecord('abandoned')
    assert.deepEqual(record.players.map(p => [p.seatId, p.accountId, p.points]), [['p1', 7, 0], ['p2', null, 0]])
    assert.equal(record.status, 'abandoned')
    assert.equal(record.winner, null)
  })
})

describe('Room lobby', () => {
  const lobby4 = () => {
    const room = new Room('r', 4, { rng: seeded(30) })
    ;['a', 'b', 'c', 'd'].forEach((n, i) => room.join(n, `s${i}`))
    return room // p1 A, p2 B, p3 A, p4 B
  }

  test('players land on the emptier team, A first', () => {
    const room = new Room('r', 4)
    ;['a', 'b', 'c'].forEach((n, i) => room.join(n, `s${i}`))
    assert.deepEqual(room.players.map(p => p.team), ['A', 'B', 'A'])
  })

  test('chooseTeam moves into a free slot and clears ready; a full team refuses', () => {
    const room = new Room('r', 4)
    room.join('a', 's0')
    room.join('b', 's1')
    room.setReady('p1', true)
    room.chooseTeam('p1', 'B')
    assert.equal(room.players[0].team, 'B')
    assert.equal(room.ready.has('p1'), false)
    room.join('c', 's2')
    room.join('d', 's3') // both land on A, so A and B hold two each
    assert.throws(() => room.chooseTeam('p3', 'B'), /full/)
  })

  test('an accepted swap trades the teams and clears both ready flags', () => {
    const room = lobby4()
    room.setReady('p1', true)
    room.setReady('p2', true)
    room.requestSwap('p1', 'p2')
    room.respondToSwap('p2', 'p1', true)
    assert.deepEqual(room.players.map(p => p.team), ['B', 'A', 'A', 'B'])
    assert.equal(room.ready.size, 0)
    assert.equal(room.swaps.size, 0)
  })

  test('a declined swap changes nothing and stays visible to the asker until dismissed', () => {
    const room = lobby4()
    room.requestSwap('p1', 'p2')
    room.respondToSwap('p2', 'p1', false)
    assert.deepEqual(room.players.map(p => p.team), ['A', 'B', 'A', 'B'])
    assert.deepEqual(room.stateFor('p1').swap.outgoing, { to: 'p2', status: 'declined' })
    room.cancelSwap('p1')
    assert.equal(room.stateFor('p1').swap.outgoing, null)
  })

  test('only the asked player sees the request', () => {
    const room = lobby4()
    room.requestSwap('p1', 'p2')
    assert.deepEqual(room.stateFor('p2').swap.incoming, ['p1'])
    assert.deepEqual(room.stateFor('p3').swap.incoming, [])
  })

  test('swap rules: opponents only, and only the asked player can answer', () => {
    const room = lobby4()
    assert.throws(() => room.requestSwap('p1', 'p3'), /opponent/)
    room.requestSwap('p1', 'p2')
    assert.throws(() => room.respondToSwap('p4', 'p1', true), /No swap request/)
  })

  test('a request goes stale when the asked player leaves', () => {
    const room = lobby4()
    room.requestSwap('p1', 'p2')
    room.removePlayer('p2')
    assert.equal(room.swaps.size, 0)
  })

  test('seats follow the chosen teams: partners sit across the table', () => {
    const room = lobby4()
    room.requestSwap('p1', 'p2')
    room.respondToSwap('p2', 'p1', true) // p1 B, p2 A, p3 A, p4 B
    startRoom(room)
    assert.deepEqual(room.players.map(p => p.id), ['p2', 'p1', 'p3', 'p4'])
    assert.deepEqual(room.players.map(p => p.team), ['A', 'B', 'A', 'B'])
  })

  test('team changes and swaps are refused once the game started', () => {
    const room = startRoom(lobby4())
    assert.throws(() => room.requestSwap('p1', 'p2'), /started/)
    assert.throws(() => room.chooseTeam('p1', 'B'), /started/)
  })
})

describe('RoomManager', () => {
  test('creates, gets and removes rooms', () => {
    const rooms = new RoomManager({ newId: () => 'abc' })
    const room = rooms.create(2)
    assert.equal(rooms.get('abc'), room)
    rooms.remove('abc')
    assert.throws(() => rooms.get('abc'), /not found/)
  })

  test('empty lobby is removed as soon as it is refreshed', () => {
    const rooms = new RoomManager({ newId: () => 'lobby' })
    const room = rooms.create(4)
    rooms.refresh(room)
    assert.throws(() => rooms.get('lobby'), /not found/)
  })

  test('started game with nobody connected is removed after the grace period', async () => {
    const rooms = new RoomManager({ newId: () => 'g1', graceMs: 30 })
    const room = rooms.create(2)
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    room.detach('s1')
    room.detach('s2')
    rooms.refresh(room)
    await sleep(80)
    assert.throws(() => rooms.get('g1'), /not found/)
  })

  test('a reconnect inside the grace period keeps the game', async () => {
    const rooms = new RoomManager({ newId: () => 'g2', graceMs: 40 })
    const room = rooms.create(2)
    const { token } = room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    room.detach('s1')
    room.detach('s2')
    rooms.refresh(room)
    room.reconnect(token, 's3')
    rooms.refresh(room)
    await sleep(100)
    assert.equal(rooms.get('g2'), room)
  })

  test('public list holds only open public lobbies with players', () => {
    let n = 0
    const rooms = new RoomManager({ newId: () => `r${n++}` })
    const pub = rooms.create(2, { visibility: 'public' })
    const priv = rooms.create(2)
    assert.equal(priv.visibility, 'private')
    assert.deepEqual(rooms.listPublic(), [], 'empty room is not listed')
    pub.join('A', 's1')
    priv.join('B', 's2')
    assert.deepEqual(rooms.listPublic().map(r => r.id), ['r0'])
    pub.join('C', 's3') // full: unlisted, even before the game starts
    assert.deepEqual(rooms.listPublic(), [])
  })

  test('the last player leaving a lobby removes the room right away', () => {
    const rooms = new RoomManager({ newId: () => 'x' })
    const room = rooms.create(4)
    const { seatId } = room.join('A', 's1')
    room.leave(seatId)
    rooms.refresh(room)
    assert.throws(() => rooms.get('x'), /not found/)
  })

  test('onChange fires on refresh', () => {
    let calls = 0
    const rooms = new RoomManager({ newId: () => 'y', onChange: () => calls++ })
    rooms.refresh(rooms.create(2))
    assert.equal(calls, 1)
  })

  test('a room nobody joins is removed after the unjoined timeout', async () => {
    const rooms = new RoomManager({ newId: () => 'o1', unjoinedMs: 30 })
    rooms.create(2)
    await sleep(80)
    assert.throws(() => rooms.get('o1'), /not found/)
  })

  test('the unjoined timeout leaves a room that has a player', async () => {
    const rooms = new RoomManager({ newId: () => 'o2', unjoinedMs: 30 })
    rooms.create(2).join('A', 's1')
    await sleep(80)
    assert.equal(rooms.get('o2').players.length, 1)
  })

  describe('turn timeout', () => {
    const publicRoom = (rooms, id) => {
      const room = rooms.create(2, { visibility: 'public' })
      const { token } = room.join('A', 's1')
      room.join('B', 's2')
      startRoom(room)
      return { room, token }
    }

    test('a public game stalled on the seat on turn is abandoned after the timeout', async () => {
      let dropped = null
      const rooms = new RoomManager({ newId: () => 't1', turnTimeoutMs: 30, onAbandon: (_room, d) => { dropped = d } })
      const { room } = publicRoom(rooms)
      room.detach('s1') // p1 starts, so p1 is on turn
      rooms.refresh(room)
      await sleep(80)
      assert.deepEqual(dropped.names, ['A'])
      assert.equal(room.started, false)
      assert.deepEqual(room.players.map(p => p.id), ['p2'])
    })

    test('a seat that returns inside the timeout keeps the game', async () => {
      const rooms = new RoomManager({ newId: () => 't2', turnTimeoutMs: 40 })
      const { room, token } = publicRoom(rooms)
      room.detach('s1')
      rooms.refresh(room)
      room.reconnect(token, 's3')
      rooms.refresh(room)
      await sleep(100)
      assert.equal(room.started, true)
    })

    test('a private game is never abandoned', async () => {
      const rooms = new RoomManager({ newId: () => 't3', turnTimeoutMs: 30 })
      const room = rooms.create(2)
      room.join('A', 's1')
      room.join('B', 's2')
      startRoom(room)
      room.detach('s1')
      rooms.refresh(room)
      await sleep(80)
      assert.equal(room.started, true)
    })

    test('the timer starts when the turn reaches a seat that already dropped', async () => {
      const rooms = new RoomManager({ newId: () => 't4', turnTimeoutMs: 30 })
      const { room } = publicRoom(rooms)
      room.detach('s2') // p2 is offline, but p1 is on turn
      rooms.refresh(room)
      await sleep(60)
      assert.equal(room.started, true, 'no timer while the seat on turn is connected')

      const p = room.game.round.currentPlayer
      room.play(p.id, p.hand[0].id, [])
      rooms.watch(room)
      await sleep(80)
      assert.equal(room.started, false)
    })

    test('everybody offline: abandon empties the lobby and the room is removed', async () => {
      const rooms = new RoomManager({ newId: () => 't5', turnTimeoutMs: 30, graceMs: 60_000 })
      const { room } = publicRoom(rooms)
      room.detach('s1')
      room.detach('s2')
      rooms.refresh(room)
      await sleep(80)
      assert.throws(() => rooms.get('t5'), /not found/)
    })

    test('a pause holds off the abandon, resuming lets it run out', async () => {
      const rooms = new RoomManager({ newId: () => 't6', turnTimeoutMs: 60, turnPauseMaxMs: 1000 })
      const { room } = publicRoom(rooms)
      room.detach('s1')
      rooms.refresh(room)
      rooms.setStallPaused(room, 'p2', true)
      assert.equal(rooms.stallFor(room).paused, true)
      await sleep(120)
      assert.equal(room.started, true)
      rooms.setStallPaused(room, 'p2', false)
      await sleep(120)
      assert.equal(room.started, false)
    })

    test('pausing when nobody is being waited for is rejected', () => {
      const rooms = new RoomManager({ newId: () => 't7' })
      const { room } = publicRoom(rooms)
      assert.throws(() => rooms.setStallPaused(room, 'p1', true), /Nobody/)
    })

    test('seatOf finds the room and seat an account holds', () => {
      const rooms = new RoomManager({ newId: () => 'a1' })
      const room = rooms.create(2)
      room.join('Ana', 's1', 7)
      assert.equal(rooms.seatOf(7).room, room)
      assert.equal(rooms.seatOf(7).seatId, 'p1')
      assert.equal(rooms.seatOf(8), null)
    })
  })
})

describe('Room forfeit and abandon vote', () => {
  const started4 = seed => {
    const room = new Room('r', 4, { rng: seeded(seed) })
    ;['a', 'b', 'c', 'd'].forEach((n, i) => room.join(n, `s${i + 1}`))
    return startRoom(room) // p1 A, p2 B, p3 A, p4 B
  }

  test('a forfeit ends the game for every seat and the other team wins', () => {
    const room = started4(60)
    room.forfeit('p2')
    assert.equal(room.game.isOver, true)
    assert.equal(room.stateFor('p1').winner, 'A')
    assert.deepEqual(room.stateFor('p1').forfeit, { seatId: 'p2', team: 'B' })
    assert.throws(() => room.forfeit('p1'), /Game is over/)
    assert.equal(room.gameRecord('forfeited').status, 'forfeited')
  })

  test('a lobby has nothing to forfeit', () => {
    const room = new Room('r', 2)
    room.join('A', 's1')
    assert.throws(() => room.forfeit('p1'), /not started/)
  })

  test('the vote needs an offline seat, and one vote at a time', () => {
    const room = started4(61)
    assert.throws(() => room.proposeAbandon('p1'), /Nobody is offline/)
    room.detach('s4')
    room.proposeAbandon('p1')
    assert.throws(() => room.proposeAbandon('p2'), /already open/)
  })

  test('it passes only when every connected seat agrees', () => {
    const room = started4(62)
    room.detach('s4')
    room.proposeAbandon('p1')
    assert.equal(room.abandonPollPassed, false)
    room.voteAbandon('p2', true)
    assert.equal(room.abandonPollPassed, false)
    assert.deepEqual(room.stateFor('p1').abandonPoll.waiting, ['p3'])
    room.voteAbandon('p3', true)
    assert.equal(room.abandonPollPassed, true)
  })

  test('one no declines the vote, and the others can dismiss it', () => {
    const room = started4(63)
    room.detach('s4')
    room.proposeAbandon('p1')
    room.voteAbandon('p2', false)
    assert.equal(room.abandonPollPassed, false)
    assert.deepEqual([room.abandonPoll.status, room.abandonPoll.declinedBy], ['declined', 'p2'])
    assert.throws(() => room.voteAbandon('p3', true), /No vote is open/)
    room.cancelAbandonPoll('p3')
    assert.equal(room.abandonPoll, null)
  })

  test('only the proposer can withdraw a pending vote', () => {
    const room = started4(64)
    room.detach('s4')
    room.proposeAbandon('p1')
    assert.throws(() => room.cancelAbandonPoll('p2'), /proposer/)
    room.cancelAbandonPoll('p1')
    assert.equal(room.abandonPoll, null)
  })

  test('a seat that is offline cannot propose or vote', () => {
    const room = started4(65)
    room.detach('s4')
    room.detach('s3')
    assert.throws(() => room.proposeAbandon('p3'), /connected/)
    room.proposeAbandon('p1')
    assert.throws(() => room.voteAbandon('p3', true), /connected/)
  })

  test('the vote is dropped when everybody is back', () => {
    const room = started4(66)
    room.detach('s4')
    room.proposeAbandon('p1')
    room.reattach('p4', 's9')
    room.prunePoll()
    assert.equal(room.abandonPoll, null)
  })
})

describe('RoomManager abandon vote', () => {
  const setup = (rooms, count = 4) => {
    const room = rooms.create(count)
    for (let i = 1; i <= count; i++) room.join(`P${i}`, `s${i}`)
    startRoom(room)
    return room
  }

  test('a unanimous vote abandons a private game and keeps the others in the lobby', () => {
    let dropped = null
    const rooms = new RoomManager({ newId: () => 'v1', onAbandon: (_room, d) => { dropped = d } })
    const room = setup(rooms)
    room.detach('s4')
    rooms.refresh(room)
    rooms.proposeAbandon(room, 'p1')
    rooms.voteAbandon(room, 'p2', true)
    assert.equal(room.started, true, 'still waiting for p3')
    rooms.voteAbandon(room, 'p3', true)
    assert.equal(room.started, false)
    assert.deepEqual(dropped.names, ['P4'])
    assert.equal(dropped.reason, 'vote')
    assert.deepEqual(room.players.map(p => p.id), ['p1', 'p2', 'p3'])
  })

  test('a declined vote keeps the game running', () => {
    const rooms = new RoomManager({ newId: () => 'v2' })
    const room = setup(rooms)
    room.detach('s4')
    rooms.proposeAbandon(room, 'p1')
    rooms.voteAbandon(room, 'p2', false)
    assert.equal(room.started, true)
  })

  test('the vote passes by itself when the last undecided seat drops', () => {
    let abandoned = 0
    const rooms = new RoomManager({ newId: () => 'v3', onAbandon: () => abandoned++ })
    const room = setup(rooms)
    room.detach('s4')
    rooms.proposeAbandon(room, 'p1')
    rooms.voteAbandon(room, 'p2', true)
    room.detach('s3') // p3 never voted, and now is not connected
    rooms.refresh(room)
    assert.equal(abandoned, 1)
    assert.equal(room.started, false)
  })

  test('a lone connected seat can end the game', () => {
    const rooms = new RoomManager({ newId: () => 'v4' })
    const room = setup(rooms, 2)
    room.detach('s2')
    rooms.proposeAbandon(room, 'p1')
    assert.equal(room.started, false)
  })
})
