import Bot from './Bot.js'

export default class EasyBot extends Bot {
  chooseMove (table) {
    const moves = this.legalMoves(table)
    const discards = moves.filter(m => m.tableCardIds.length === 0)
    const simpleCaptures = moves.filter(m => m.tableCardIds.length === 1)

    // Beginners occasionally overlook captures or don't spot multi-card sums.
    if (simpleCaptures.length > 0 && this.rng() >= 0.35) {
      return simpleCaptures[Math.floor(this.rng() * simpleCaptures.length)]
    }

    const pool = discards.length > 0 ? discards : moves
    return pool[Math.floor(this.rng() * pool.length)]
  }
}
