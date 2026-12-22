import Player from '../../shared/engine/Player.js'
import { TAKE_SUM } from '../../shared/constants.js'

export default class Bot extends Player {
  constructor (id, name, team, difficulty, rng = Math.random) {
    super(id, name, team, { isBot: true, difficulty })
    this.rng = rng
  }

  // Every move accepted by the engine: discards and valid captures.
  legalMoves (table) {
    const moves = []

    for (const card of this.hand) {
      moves.push({ cardId: card.id, tableCardIds: [] })
      const findCaptures = (start, selected, sum) => {
        if (sum === TAKE_SUM) {
          moves.push({ cardId: card.id, tableCardIds: selected.map(c => c.id) })
          return
        }

        for (let i = start; i < table.length; i++) {
          const next = sum + table[i].value
          if (next <= TAKE_SUM) findCaptures(i + 1, [...selected, table[i]], next)
        }
      }
      findCaptures(0, [], card.value)
    }
    return moves
  }

  chooseMove () { throw new Error('Bot strategy is not implemented') }
}
