import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { startRoom } from './helpers.js'
import Game from '../shared/engine/Game.js'
import Player from '../shared/engine/Player.js'
import Room from '../server/Room.js'
import RoomManager from '../server/RoomManager.js'
import RoomStore from '../server/RoomStore.js'
import Database from '../server/Database.js'
import Accounts from '../server/Accounts.js'
import { isValidCapture } from '../shared/engine/rules.js'

const seeded = seed => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

// Bot: first valid capture from any table subset of up to 3 cards, else discard the first card
function findMove (round) {
  const p = round.currentPlayer
  const table = round.table
  const subsets = []
  const walk = (start, acc) => {
    if (acc.length > 0) subsets.push(acc)
    if (acc.length === 3) return
    for (let i = start; i < table.length; i++) walk(i + 1, [...acc, table[i]])
  }
  walk(0, [])
  for (const card of p.hand) {
    const s = subsets.find(sub => isValidCapture(card, sub))
    if (s) return [card.id, s.map(x => x.id)]
  }
  return [p.hand[0].id, []]
}

const roundTrip = value => JSON.parse(JSON.stringify(value))

describe('engine snapshots', () => {
  test('a game restored mid-round plays the rest of the round exactly like the original', () => {
    const players = ['a', 'b', 'c', 'd'].map(id => new Player(id, id))
    const original = new Game(players, { rng: seeded(9) })
    original.startRound()
    for (let i = 0; i < 20; i++) {
      const [cardId, ids] = findMove(original.round)
      original.play(original.round.currentPlayer.id, cardId, ids)
    }

    const restored = Game.restore(roundTrip(original.snapshot()), seeded(9))
    assert.deepEqual(restored.snapshot(), original.snapshot())

    const finishRound = game => {
      let summary = null
      while (!summary) {
        const [cardId, ids] = findMove(game.round)
        summary = game.play(game.round.currentPlayer.id, cardId, ids)
      }
      return summary
    }
    assert.deepEqual(finishRound(restored), finishRound(original))
    assert.deepEqual(restored.scores, original.scores)
  })

  test('a restored room keeps the game, tokens and accounts, with every seat offline', () => {
    const room = new Room('r', 2, { rng: seeded(50), visibility: 'public' })
    const { token } = room.join('A', 's1', 7)
    room.join('B', 's2')
    startRoom(room)
    for (let i = 0; i < 5; i++) {
      const [cardId, ids] = findMove(room.game.round)
      room.play(room.game.round.currentPlayer.id, cardId, ids)
    }

    const back = Room.restore(roundTrip(room.snapshot()), { rng: seeded(50) })
    assert.deepEqual(back.stateFor('p1').round, room.stateFor('p1').round)
    assert.deepEqual(back.stateFor('p1').scores, room.stateFor('p1').scores)
    assert.equal(back.visibility, 'public')
    assert.equal(back.connectedCount, 0)
    assert.equal(back.seatOfAccount(7), 'p1')
    assert.equal(back.reconnect(token, 's9'), 'p1')
    assert.equal(back.stateFor('p1').players.find(p => p.id === 'p1').connected, true)
  })
})

describe('RoomManager with a store', () => {
  test('a game survives a restart: every seat offline, tokens still valid', () => {
    const db = new Database()
    const store = new RoomStore({ db })
    const first = new RoomManager({ newId: () => 'g1', store })
    const room = first.create(2)
    const { token } = room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    first.watch(room)
    const p = room.game.round.currentPlayer
    room.play(p.id, p.hand[0].id, [])
    first.watch(room)

    const second = new RoomManager({ store })
    second.restore()
    const back = second.get('g1')
    assert.equal(back.started, true)
    assert.equal(back.connectedCount, 0)
    assert.equal(back.reconnect(token, 's3'), 'p1')
    assert.deepEqual(back.stateFor('p1').round.table, room.stateFor('p1').round.table)

    second.remove('g1')
    assert.equal(store.loadAll().length, 0)
  })

  test('a room that goes back to a lobby leaves the store', () => {
    const store = new RoomStore({ db: new Database() })
    const rooms = new RoomManager({ newId: () => 'g2', store })
    const room = rooms.create(2, { visibility: 'public' })
    room.join('A', 's1')
    room.join('B', 's2')
    startRoom(room)
    rooms.watch(room)
    assert.equal(store.loadAll().length, 1)

    room.detach('s1') // p1 is on turn
    room.abandon()
    rooms.refresh(room)
    assert.equal(store.loadAll().length, 0)
  })

  test('a corrupt saved room is skipped and deleted instead of stopping the server', () => {
    const db = new Database()
    const store = new RoomStore({ db })
    db.prepare('INSERT INTO live_rooms (id, data, updated_at) VALUES (?, ?, ?)').run('bad', '{not json', 0)
    const rooms = new RoomManager({ store })
    assert.doesNotThrow(() => rooms.restore())
    assert.equal(rooms.rooms.size, 0)
    assert.equal(store.loadAll().length, 0)
  })
})

describe('Database migrations', () => {
  test('a database made before preferences existed is upgraded in place', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'escova-'))
    try {
      const file = path.join(dir, 'old.db')
      const old = new DatabaseSync(file)
      old.exec('CREATE TABLE accounts (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL)')
      old.exec("INSERT INTO accounts (username, password_hash, created_at) VALUES ('Ana', 'x', 0)")
      old.close()

      const db = new Database({ file })
      const accounts = new Accounts({ db })
      assert.equal(accounts.isTaken('ana'), true)
      assert.deepEqual(accounts.preferencesOf(1), {})
      const version = db.version
      db.close()
      assert.equal(new Database({ file }).version, version) // reopening runs nothing again
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
