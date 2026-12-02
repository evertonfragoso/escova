import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import Card from '../shared/engine/Card.js'
import Player from '../shared/engine/Player.js'

describe('public badges', () => {
  test('hasSeteBelo is true only once the 7 of diamonds is captured', () => {
    const p = new Player('p1', 'Ana', 'A')
    assert.equal(p.toPublicJSON().hasSeteBelo, false)
    p.captured.push(new Card('7', 'hearts'))
    assert.equal(p.toPublicJSON().hasSeteBelo, false)
    p.captured.push(new Card('7', 'diamonds'))
    assert.equal(p.toPublicJSON().hasSeteBelo, true)
  })

  test('escovas are public', () => {
    const p = new Player('p1', 'Ana', 'A')
    p.escovas = 2
    assert.equal(p.toPublicJSON().escovas, 2)
  })
})

describe('round summary player points', () => {
  test('player points are escovas plus the sete belo holder, and sum to at most team points', async () => {
    const { default: Game } = await import('../shared/engine/Game.js')
    const seeded = seed => () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const players = ['a', 'b'].map(id => new Player(id, id))
    const game = new Game(players, { rng: seeded(77) })
    game.startRound()
    // Force an end state: both players have captured, one holds the sete belo
    players[0].captured = [new Card('7', 'diamonds')]
    players[1].escovas = 2
    game.round.deck.cards = []
    game.round.players.forEach(p => { p.hand = [] })
    game.round.table = []
    game.round.lastCapturer = 'a'
    const summary = game.endRound()
    const a = summary.players.find(p => p.id === 'a')
    const b = summary.players.find(p => p.id === 'b')
    assert.equal(a.points, 1)
    assert.equal(b.points, 2)
    assert.equal(a.cardsCaptured, 1)
    assert.ok(a.points <= summary.points[a.team], 'a player cannot score more than their team')
    assert.ok(b.points <= summary.points[b.team], 'a player cannot score more than their team')
  })
})
