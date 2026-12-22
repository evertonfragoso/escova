import Bot from './Bot.js'
import { PRIMEIRA_VALUE, SUIT } from '../../shared/constants.js'

export default class NormalBot extends Bot {
  evaluateMove (move, table) {
    if (move.tableCardIds.length === 0) return 0

    const captured = [
      this.hand.find(card => card.id === move.cardId),
      ...table.filter(card => move.tableCardIds.includes(card.id))
    ]

    let score = captured.length * 0.5

    if (captured.some(card => card.isSeteBelo())) score += 100

    score += captured.filter(card => card.suit === SUIT.DIAMONDS).length * 5

    score += captured.reduce(
      (total, card) => total + PRIMEIRA_VALUE[card.rank] * 0.1,
      0
    )

    if (move.tableCardIds.length === table.length) score += 8

    return score
  }

  chooseMove (table) {
    const moves = this.legalMoves(table)
    const scored = moves.map(move => ({
      move,
      score: this.evaluateMove(move, table)
    }))

    const best = Math.max(...scored.map(item => item.score))
    const candidates = scored.filter(item => item.score === best)

    return candidates[Math.floor(this.rng() * candidates.length)].move
  }
}
