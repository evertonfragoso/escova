import Bot from './Bot.js'
import { PRIMEIRA_VALUE, SUIT } from '../../shared/constants.js'

export default class NormalBot extends Bot {
  discardScore (card) {
    let score = -PRIMEIRA_VALUE[card.rank] * 0.15
    if (card.isSeteBelo()) score -= 40
    if (card.suit === SUIT.DIAMONDS) score -= 6
    return score
  }

  evaluateMove (move, table) {
    const played = this.hand.find(card => card.id === move.cardId)
    if (move.tableCardIds.length === 0) return this.discardScore(played)

    const captured = [
      played,
      ...table.filter(card => move.tableCardIds.includes(card.id))
    ]

    // Slightly greedy for big piles and flashy escovas.
    let score = captured.length * 0.7

    if (captured.some(card => card.isSeteBelo())) score += 100

    score += captured.filter(card => card.suit === SUIT.DIAMONDS).length * 5

    score += captured.reduce(
      (total, card) => total + PRIMEIRA_VALUE[card.rank] * 0.1,
      0
    )

    if (move.tableCardIds.length === table.length) score += 18

    return score
  }

  chooseMove (table) {
    const moves = this.legalMoves(table)
    const scored = moves.map(move => ({
      move,
      // Tiny random noise keeps medium feeling human and a bit playful.
      score: this.evaluateMove(move, table) + (this.rng() - 0.5) * 3
    }))

    const best = Math.max(...scored.map(item => item.score))
    const candidates = scored.filter(item => item.score === best)

    return candidates[Math.floor(this.rng() * candidates.length)].move
  }
}
