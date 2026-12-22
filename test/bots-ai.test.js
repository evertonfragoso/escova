import { test } from 'node:test'
import assert from 'node:assert/strict'
import Card from '../shared/engine/Card.js'
import Bot from '../server/bots/Bot.js'
import EasyBot from '../server/bots/EasyBot.js'
import NormalBot from '../server/bots/NormalBot.js'
import HardBot from '../server/bots/HardBot.js'
import createBot from '../server/bots/createBot.js'

const card = (rank, suit = 'clubs') => new Card(rank, suit)

test('difficulty classes extend the generic Bot class', () => {
  assert.ok(new EasyBot('p1', 'Ana', 'A', 'easy') instanceof Bot)
  assert.ok(new NormalBot('p1', 'Ana', 'A', 'normal') instanceof Bot)
  assert.ok(new HardBot('p1', 'Ana', 'A', 'hard') instanceof Bot)
})

test('factory creates the correct difficulty', () => {
  assert.ok(createBot('p1', 'Ana', 'A', 'easy') instanceof EasyBot)
  assert.ok(createBot('p1', 'Ana', 'A', 'normal') instanceof NormalBot)
  assert.ok(createBot('p1', 'Ana', 'A', 'hard') instanceof HardBot)
  assert.throws(() => createBot('p1', 'Ana', 'A', 'expert'))
})

test('legal moves include discards and valid captures', () => {
  const bot = new EasyBot('p1', 'Ana', 'A', 'easy')
  bot.hand = [card('K'), card('2')]

  const table = [
    card('5', 'hearts'),
    card('3', 'spades'),
    card('K', 'diamonds')
  ]

  const moves = bot.legalMoves(table)

  assert.ok(moves.some(move =>
    move.cardId === 'K-clubs' &&
    move.tableCardIds.length === 0
  ))

  assert.ok(moves.some(move =>
    move.cardId === 'K-clubs' &&
    move.tableCardIds.includes('5-hearts')
  ))

  assert.ok(moves.some(move =>
    move.cardId === '2-clubs' &&
    move.tableCardIds.includes('3-spades') &&
    move.tableCardIds.includes('K-diamonds')
  ))

  for (const move of moves.filter(m => m.tableCardIds.length)) {
    const played = bot.hand.find(c => c.id === move.cardId)
    const captured = table.filter(c => move.tableCardIds.includes(c.id))
    assert.equal(
      played.value + captured.reduce((sum, c) => sum + c.value, 0),
      15
    )
  }
})

test('easy bot chooses one of its legal moves', () => {
  const bot = new EasyBot('p1', 'Ana', 'A', 'easy', () => 0)
  bot.hand = [card('K'), card('2')]

  const table = [card('5', 'hearts')]
  const move = bot.chooseMove(table)

  assert.ok(bot.legalMoves(table).some(candidate =>
    candidate.cardId === move.cardId &&
    candidate.tableCardIds.join() === move.tableCardIds.join()
  ))
})

test('normal bot prioritises capturing the sete belo', () => {
  const bot = new NormalBot('p1', 'Ana', 'A', 'normal', () => 0)
  bot.hand = [card('K'), card('2')]

  const table = [
    card('5', 'hearts'),
    card('3', 'spades'),
    card('6', 'diamonds'),
    card('7', 'diamonds')
  ]

  const move = bot.chooseMove(table)

  assert.ok(move.tableCardIds.length > 0)
  assert.ok(
    [move.cardId, ...move.tableCardIds].includes('7-diamonds')
  )
})

test('hard bot returns a legal move', () => {
  const bot = new HardBot('p1', 'Ana', 'A', 'hard', () => 0)
  bot.hand = [card('K'), card('2')]

  const table = [
    card('5', 'hearts'),
    card('3', 'spades'),
    card('K', 'diamonds')
  ]

  const move = bot.chooseMove(table)

  assert.ok(bot.legalMoves(table).some(candidate =>
    candidate.cardId === move.cardId &&
    candidate.tableCardIds.join() === move.tableCardIds.join()
  ))
})
