import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import Room from '../server/Room.js'

const seeded = seed => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const lobby = (capacity = 4) => {
  const room = new Room('r', capacity, { rng: seeded(30) })
  room.join('Ana', 's1')
  room.join('Bruno', 's2')
  return room
}

const botIn = room => room.players.find(player => player.isBot)

describe('Room bots', () => {
  test('only the creator can add or remove bots', () => {
    const room = lobby()
    room.addBot('p1', 'B', 'normal')
    const bot = botIn(room)

    assert.ok(bot)
    assert.throws(() => room.addBot('p2', 'A', 'easy'), /creator|host/i)
    assert.throws(() => room.removeBot('p2', bot.id), /creator|host/i)
  })

  test('a bot gets a generated name, team, difficulty and ready status', () => {
    const room = lobby()
    room.addBot('p1', 'B', 'hard')

    const bot = botIn(room)
    assert.ok(bot)
    assert.match(bot.name, /\(Bot\)$/)
    assert.equal(bot.team, 'B')
    assert.equal(bot.difficulty, 'hard')
    assert.equal(room.ready.has(bot.id), true)
    assert.equal(room.stateFor('p1').players.find(p => p.id === bot.id).connected, true)
  })

  test('invalid bot teams and difficulties are rejected', () => {
    const room = lobby()
    assert.throws(() => room.addBot('p1', 'C', 'easy'))
    assert.throws(() => room.addBot('p1', 'B', 'expert'))
    assert.equal(room.players.length, 2)
  })

  test('bots occupy room capacity and cannot be added to a full room', () => {
    const room = new Room('r', 2, { rng: seeded(31) })
    room.join('Ana', 's1')
    room.addBot('p1', 'B', 'easy')

    assert.equal(room.isFull, true)
    assert.equal(room.players.length, 2)
    assert.throws(() => room.addBot('p1', 'A', 'normal'), /full|capacity/i)
    assert.equal(room.started, false)
  })

  test('the creator can remove a bot and free its seat', () => {
    const room = lobby()
    room.addBot('p1', 'B', 'normal')
    const bot = botIn(room)

    room.removeBot('p1', bot.id)

    assert.equal(room.players.some(player => player.id === bot.id), false)
    assert.equal(room.isFull, false)
    assert.equal(room.ready.has(bot.id), false)
  })

  test('a human can swap teams with a bot without a bot reply', () => {
    const room = lobby()
    room.addBot('p1', 'B', 'normal')
    const bot = botIn(room)
    const human = room.players.find(player => player.id === 'p1')

    room.requestSwap(human.id, bot.id)

    assert.equal(human.team, 'B')
    assert.equal(bot.team, 'A')
    assert.equal(room.swaps.has(human.id), false)
  })

  test('bots cannot initiate swap requests', () => {
    const room = lobby()
    room.addBot('p1', 'B', 'easy')
    const bot = botIn(room)

    assert.throws(() => room.requestSwap(bot.id, 'p1'))
  })
})

describe('Room swap request restrictions', () => {
  const fourPlayers = () => {
    const room = new Room('r', 4, { rng: seeded(32) })
    ;['Ana', 'Bruno', 'Carla', 'Diego'].forEach((name, i) => {
      room.join(name, `s${i + 1}`)
    })
    return room
  }

  test('a player with an incoming pending request cannot initiate a swap', () => {
    const room = fourPlayers()
    room.requestSwap('p1', 'p2')

    assert.throws(() => room.requestSwap('p2', 'p3'))
  })

  test('a player cannot create a second outgoing pending request', () => {
    const room = fourPlayers()
    room.requestSwap('p1', 'p2')

    assert.throws(() => room.requestSwap('p1', 'p4'))
  })
})
