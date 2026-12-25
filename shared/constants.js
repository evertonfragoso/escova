// Single source of truth. See docs/DECISIONS.md#constants-have-one-home

// Players and teams
export const PLAYER_COUNTS = Object.freeze([2, 4])
export const TEAMS = Object.freeze(['A', 'B'])
export const BOT_DIFFICULTIES = Object.freeze(['easy', 'normal', 'hard'])

// Disconnects: the countdown banner shows when this much time is left. See docs/RULES.md#disconnects
export const STALL_WARNING_MS = 15_000

// Rooms
export const VISIBILITY = Object.freeze({ PUBLIC: 'public', PRIVATE: 'private' })
export const VISIBILITIES = Object.freeze(Object.values(VISIBILITY))

// Scoring
export const TARGET_SCORE = 11 // default goal
export const MIN_TARGET_SCORE = 11
export const MAX_TARGET_SCORE = 99

// Round
export const HAND_SIZE = 3
export const START_TABLE_SIZE = 4
export const TAKE_SUM = 15

// Deck
export const SUIT = Object.freeze({
  CLUBS: 'clubs',
  DIAMONDS: 'diamonds',
  HEARTS: 'hearts',
  SPADES: 'spades'
})
export const SUITS = Object.freeze(Object.values(SUIT))
export const RANKS = Object.freeze(['A', '2', '3', '4', '5', '6', '7', 'Q', 'J', 'K'])
export const DECK_SIZE = SUITS.length * RANKS.length
export const SETE_BELO = Object.freeze({ rank: '7', suit: SUIT.DIAMONDS })

// Card art
export const DECK_STYLE = Object.freeze({ FRENCH: 'french', SPANISH: 'spanish' })
export const DECK_STYLES = Object.freeze(Object.values(DECK_STYLE))
export const DEFAULT_DECK_STYLE = DECK_STYLE.FRENCH

// See docs/RULES.md#card-values
export const RANK_VALUE = Object.freeze({ A: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, Q: 8, J: 9, K: 10 })

// See docs/RULES.md#round-scoring
export const PRIMEIRA_VALUE = Object.freeze({ 7: 21, 6: 18, A: 16, 5: 15, 4: 14, 3: 13, 2: 12, Q: 10, J: 10, K: 10 })

// Accounts
export const USERNAME_MIN = 3
export const USERNAME_MAX = 20
export const USERNAME_PATTERN = /^[A-Za-z0-9_-]+$/
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128
