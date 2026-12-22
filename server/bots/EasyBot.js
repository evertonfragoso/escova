import Bot from './Bot.js'

export default class EasyBot extends Bot {
  chooseMove (table) {
    const moves = this.legalMoves(table)
    return moves[Math.floor(this.rng() * moves.length)]
  }
}
