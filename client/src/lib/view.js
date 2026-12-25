// Board rules for the UI: button states and selection cleanup.
// The server is the authority. These only decide what the player can click.
import { TAKE_SUM, STALL_WARNING_MS } from '../../../shared/constants.js'

// See docs/RULES.md#captures-and-discards and docs/DECISIONS.md#the-sum-includes-the-hand-card
export function selectionSum ({ handCard, table, selectedTableIds }) {
  const tableTotal = table
    .filter(c => selectedTableIds.has(c.id))
    .reduce((n, c) => n + c.value, 0)
  return (handCard?.value ?? 0) + tableTotal
}

export function canDiscard ({ myTurn, cardSelected, tableCount }) {
  return myTurn && cardSelected && tableCount === 0
}

export function canCapture ({ myTurn, cardSelected, tableCount, sum }) {
  return myTurn && cardSelected && tableCount > 0 && sum === TAKE_SUM
}

// See docs/DECISIONS.md#game-over-is-one-dialog-not-two
export function activeDialog ({ view, roundSummary }) {
  if (view?.winner) return 'game'
  if (roundSummary && !roundSummary.winner) return 'round'
  return null
}

// Drops selections that no longer exist after a server update
export function prune (state, selectedHand, selectedTable) {
  const round = state.round
  const me = round.players.find(p => p.id === state.you)
  const inHand = new Set((me?.hand ?? []).map(c => c.id))
  const onTable = new Set(round.table.map(c => c.id))
  return {
    hand: selectedHand && inHand.has(selectedHand) ? selectedHand : null,
    table: new Set([...selectedTable].filter(id => onTable.has(id)))
  }
}

// The disconnect banner: hidden until the countdown is near the end, always shown while paused.
// remainingMs was measured when the state arrived, so the client counts down from receivedAt.
// See docs/RULES.md#disconnects
export function stallBanner ({ stall, receivedAt, now }) {
  if (!stall) return null
  const elapsed = stall.paused ? 0 : Math.max(0, now - receivedAt)
  const left = Math.max(0, stall.remainingMs - elapsed)
  if (!stall.paused && left > STALL_WARNING_MS) return null
  return {
    seconds: Math.ceil(left / 1000),
    paused: stall.paused,
    pausedBy: stall.pausedBy,
    canPause: stall.pauseLeftMs > 0
  }
}

// Animation shrinks with use: the more plays, the shorter the motion, never below the floor.
// See docs/DECISIONS.md#motion-follows-a-fixed-rulebook
export function motionScale (plays, { floor = 0.5, perPlay = 0.01 } = {}) {
  return Math.max(floor, 1 - plays * perPlay)
}

// Chairs around the table from the viewer's seat: you at the bottom, then clockwise.
// With 2 players the opponent sits across, with 4 the partner does. See docs/RULES.md#players-and-teams
const SLOTS = { 1: ['top'], 3: ['left', 'top', 'right'] }

export function seatsAround (players, youId) {
  const start = Math.max(0, players.findIndex(p => p.id === youId))
  const ordered = [...players.slice(start), ...players.slice(0, start)]
  const slots = SLOTS[ordered.length - 1] ?? []
  return {
    you: ordered[0],
    others: ordered.slice(1).map((player, i) => ({ player, slot: slots[i] }))
  }
}
