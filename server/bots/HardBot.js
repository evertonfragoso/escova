import NormalBot from './NormalBot.js'
import { PRIMEIRA_VALUE, SUIT, TAKE_SUM } from '../../shared/constants.js'

export default class HardBot extends NormalBot {
  discardScore (card) {
    let score = -PRIMEIRA_VALUE[card.rank] * 0.25
    if (card.isSeteBelo()) score -= 100
    if (card.suit === SUIT.DIAMONDS) score -= 10
    return score
  }

  evaluateMove (move, table) {
    const played = this.hand.find(card => card.id === move.cardId)
    if (move.tableCardIds.length === 0) return this.discardScore(played)

    const captured = [
      played,
      ...table.filter(card => move.tableCardIds.includes(card.id))
    ]

    let score = captured.length * 0.8
    if (captured.some(card => card.isSeteBelo())) score += 100
    score += captured.filter(card => card.suit === SUIT.DIAMONDS).length * 6
    score += captured.reduce(
      (total, card) => total + PRIMEIRA_VALUE[card.rank] * 0.15,
      0
    )
    if (move.tableCardIds.length === table.length) score += 22

    return score
  }

  tableThreat (table) {
    if (table.length === 0) return 0

    let threat = 0
    const tableSum = table.reduce((sum, card) => sum + card.value, 0)

    // Leaving a table whose sum is 5..14 hands the opponent a single-card escova.
    if (tableSum >= TAKE_SUM - 10 && tableSum <= TAKE_SUM - 1) {
      threat += 16
      if (table.some(card => card.isSeteBelo())) threat += 14
    }

    // Best subset value per possible opponent card rank (1..10).
    const bestBySum = new Map([[0, 0]])
    for (const card of table) {
      const cardValue = 0.5 +
        (card.isSeteBelo() ? 18 : 0) +
        (card.suit === SUIT.DIAMONDS ? 2.5 : 0) +
        PRIMEIRA_VALUE[card.rank] * 0.05

      for (const [sum, val] of [...bestBySum.entries()]) {
        const nextSum = sum + card.value
        if (nextSum >= TAKE_SUM) continue
        const nextVal = val + cardValue
        if ((bestBySum.get(nextSum) ?? -1) < nextVal) {
          bestBySum.set(nextSum, nextVal)
        }
      }
    }

    for (let value = 1; value <= 10; value++) {
      const exposed = bestBySum.get(TAKE_SUM - value)
      if (exposed) threat += exposed * 0.35
    }

    return threat
  }

  chooseMove (table) {
    const moves = this.legalMoves(table)
    const scored = moves.map(move => {
      const played = this.hand.find(card => card.id === move.cardId)

      const remaining = table.filter(
        card => !move.tableCardIds.includes(card.id)
      )

      if (move.tableCardIds.length === 0) remaining.push(played)

      return {
        move,
        score: this.evaluateMove(move, table) - this.tableThreat(remaining)
      }
    })

    const best = Math.max(...scored.map(item => item.score))
    const candidates = scored.filter(item => item.score === best)

    return candidates[Math.floor(this.rng() * candidates.length)].move
  }
}
