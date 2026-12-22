import NormalBot from './NormalBot.js'

export default class HardBot extends NormalBot {
  tableThreat (table) {
    const sums = new Set([0])

    for (const card of table) {
      for (const sum of [...sums]) {
        sums.add(sum + card.value)
      }
    }

    let threats = 0

    for (let value = 1; value <= 10; value++) {
      if (sums.has(15 - value)) threats++
    }

    return threats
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
        score: this.evaluateMove(move, table) - this.tableThreat(remaining) * 2
      }
    })

    const best = Math.max(...scored.map(item => item.score))
    const candidates = scored.filter(item => item.score === best)

    return candidates[Math.floor(this.rng() * candidates.length)].move
  }
}
