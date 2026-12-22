import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import Accounts from '../server/Accounts.js'

const PASSWORD = 'correct horse'

describe('Accounts', () => {
  test('register opens a session; usernames are unique ignoring case', async () => {
    const accounts = new Accounts()
    const { account, token } = await accounts.register('Ana', PASSWORD)
    assert.equal(account.username, 'Ana')
    assert.deepEqual(accounts.resume(token), account)
    assert.equal(accounts.isTaken('ANA'), true)
    await assert.rejects(() => accounts.register('ana', 'another pass'), /already taken/)
  })

  test('login checks the password and keeps the stored username casing', async () => {
    const accounts = new Accounts()
    await accounts.register('Ana', PASSWORD)
    const { account } = await accounts.login('ANA', PASSWORD)
    assert.equal(account.username, 'Ana')
    await assert.rejects(() => accounts.login('Ana', 'wrong password'), /Invalid username or password/)
    await assert.rejects(() => accounts.login('nobody', 'whatever1'), /Invalid username or password/)
  })

  test('five failures lock the username for ten minutes, and a success clears the count', async () => {
    let t = 0
    const accounts = new Accounts({ now: () => t })
    await accounts.register('Ana', PASSWORD)
    for (let i = 0; i < 5; i++) await assert.rejects(() => accounts.login('Ana', 'bad'), /Invalid/)
    await assert.rejects(() => accounts.login('Ana', PASSWORD), /Too many/)
    t += 10 * 60 * 1000
    await accounts.login('Ana', PASSWORD)
  })

  test('logout kills a session, and an old session expires', async () => {
    let t = 0
    const accounts = new Accounts({ now: () => t, sessionTtlMs: 1000 })
    const { token } = await accounts.register('Ana', PASSWORD)
    t = 2000
    assert.throws(() => accounts.resume(token), /expired/)
    const second = await accounts.login('Ana', PASSWORD)
    accounts.logout(second.token)
    assert.throws(() => accounts.resume(second.token), /expired/)
  })

  test('history lists games with result, partner and opponents; guests are stored with no account', async () => {
    const accounts = new Accounts()
    const { account } = await accounts.register('Ana', PASSWORD)
    const players = [
      { seatId: 'p1', name: 'Ana', team: 'A', accountId: account.id, points: 7 },
      { seatId: 'p2', name: 'Guest', team: 'B', accountId: null, points: 4 }
    ]
    accounts.recordGame({ status: 'finished', capacity: 2, targetScore: 11, winner: 'A', scores: { A: 11, B: 6 }, players })
    accounts.recordGame({ status: 'abandoned', capacity: 2, targetScore: 11, winner: null, scores: { A: 3, B: 2 }, players })

    const { stats, games } = accounts.historyFor(account.id)
    assert.deepEqual(stats, { played: 2, won: 1, lost: 0, abandoned: 1 })
    assert.deepEqual(games.map(g => g.result), ['abandoned', 'won'])
    assert.equal(games[1].opponents, 'Guest')
    assert.equal(games[1].partners, null)
    assert.deepEqual(games[1].scores, { A: 11, B: 6 })
    assert.deepEqual(accounts.historyFor(999).games, [])
  })

  test('preferences start empty and merge updates', async () => {
    const accounts = new Accounts()
    const { account } = await accounts.register('Ana', PASSWORD)
    assert.deepEqual(accounts.preferencesOf(account.id), {})
    assert.deepEqual(accounts.updatePreferences(account.id, { deckStyle: 'spanish' }), { deckStyle: 'spanish' })
    assert.deepEqual(accounts.preferencesOf(account.id), { deckStyle: 'spanish' })
  })

  test('a lockout only applies to the same username from the same source', async () => {
    const accounts = new Accounts()
    await accounts.register('Ana', PASSWORD)
    for (let i = 0; i < 5; i++) await assert.rejects(() => accounts.login('Ana', 'bad', '1.1.1.1'), /Invalid/)
    await assert.rejects(() => accounts.login('Ana', PASSWORD, '1.1.1.1'), /Too many/)
    await accounts.login('Ana', PASSWORD, '2.2.2.2')
  })
})

describe('Forfeited games in the history', () => {
  test('a forfeit counts as a win for one team and a loss for the other, and is flagged', async () => {
    const accounts = new Accounts()
    const { account: ana } = await accounts.register('Ana', PASSWORD)
    const { account: bia } = await accounts.register('Bia', PASSWORD)
    accounts.recordGame({
      status: 'forfeited',
      capacity: 2,
      targetScore: 11,
      winner: 'A',
      scores: { A: 4, B: 2 },
      players: [
        { seatId: 'p1', name: 'Ana', team: 'A', accountId: ana.id, points: 4 },
        { seatId: 'p2', name: 'Bia', team: 'B', accountId: bia.id, points: 2 }
      ]
    })
    const winner = accounts.historyFor(ana.id)
    assert.deepEqual(winner.stats, { played: 1, won: 1, lost: 0, abandoned: 0 })
    assert.deepEqual([winner.games[0].result, winner.games[0].forfeit], ['won', true])
    const loser = accounts.historyFor(bia.id)
    assert.deepEqual(loser.stats, { played: 1, won: 0, lost: 1, abandoned: 0 })
    assert.deepEqual([loser.games[0].result, loser.games[0].forfeit], ['lost', true])
  })
})
