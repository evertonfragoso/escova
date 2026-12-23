import { z } from 'zod'
import {
  BOT_DIFFICULTIES,
  DECK_SIZE,
  DECK_STYLES,
  MAX_TARGET_SCORE,
  MIN_TARGET_SCORE,
  PASSWORD_MIN,
  PASSWORD_MAX,
  PLAYER_COUNTS,
  TARGET_SCORE,
  TEAMS,
  USERNAME_MIN,
  USERNAME_MAX,
  USERNAME_PATTERN,
  VISIBILITY,
  VISIBILITIES
} from './constants.js'

export { EVENTS } from './events.js'

export const credentialsSchema = z.object({
  username: z.string().trim().min(USERNAME_MIN).max(USERNAME_MAX).regex(USERNAME_PATTERN),
  password: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX)
})

export const createRoomSchema = z.object({
  capacity: z.union(PLAYER_COUNTS.map(n => z.literal(n))),
  targetScore: z.number().int().min(MIN_TARGET_SCORE).max(MAX_TARGET_SCORE).default(TARGET_SCORE),
  visibility: z.enum(VISIBILITIES).default(VISIBILITY.PRIVATE)
})

export const joinRoomSchema = z.object({
  roomId: z.string().min(1),
  name: z.string().trim().min(1).max(20)
})

// Login is lenient on purpose: it only has to match what register accepted
export const loginSchema = z.object({
  username: z.string().trim().min(1).max(USERNAME_MAX),
  password: z.string().min(1).max(PASSWORD_MAX)
})

export const abandonVoteSchema = z.object({ agree: z.boolean() })

export const pauseSchema = z.object({ paused: z.boolean() })

export const playSchema = z.object({
  cardId: z.string().min(1),
  tableCardIds: z.array(z.string().min(1)).max(DECK_SIZE).default([])
})

// Every key is optional, so a patch can carry just the preference that changed
export const preferencesSchema = z.object({ deckStyle: z.enum(DECK_STYLES) }).partial()

export const readySchema = z.object({ ready: z.boolean() })

// See docs/DECISIONS.md#seat-ids-are-public-tokens-are-secret
export const reconnectSchema = z.object({
  roomId: z.string().min(1),
  token: z.string().min(1)
})

export const resumeAccountSchema = z.object({ token: z.string().min(1).max(200) })

export const rematchSchema = z.object({ swapPartners: z.boolean() })

export const swapSchema = z.object({ seatId: z.string().min(1) })
export const swapReplySchema = z.object({ seatId: z.string().min(1), accept: z.boolean() })
export const teamSchema = z.object({ team: z.enum(TEAMS) })
export const visibilitySchema = z.object({ visibility: z.enum(VISIBILITIES) })

export const botAddSchema = z.object({ team: z.enum(TEAMS), difficulty: z.enum(BOT_DIFFICULTIES) })
export const botRemoveSchema = z.object({ seatId: z.string().min(1) })
