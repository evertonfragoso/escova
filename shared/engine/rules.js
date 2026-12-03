import { TAKE_SUM } from '../constants.js'

export const sumValues = cards => cards.reduce((total, c) => total + c.value, 0)

// See docs/RULES.md#captures-and-discards
export function isValidCapture (playedCard, tableCards) {
  if (tableCards.length === 0) return false
  return sumValues([playedCard, ...tableCards]) === TAKE_SUM
}

// See docs/RULES.md#escova
export function isEscova (tableBeforeCapture, capturedTableCards) {
  return tableBeforeCapture.length > 0 &&
    tableBeforeCapture.length === capturedTableCards.length
}
