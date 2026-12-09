import { z } from 'zod'
import {
  DECK_SIZE,
  MAX_TARGET_SCORE,
  MIN_TARGET_SCORE,
  PLAYER_COUNTS,
  TARGET_SCORE,
  TEAMS,
  VISIBILITY,
  VISIBILITIES
} from './constants.js'

export { EVENTS } from './events.js'

export const createRoomSchema = z.object({
  capacity: z.union(PLAYER_COUNTS.map(n => z.literal(n))),
  targetScore: z.number().int().min(MIN_TARGET_SCORE).max(MAX_TARGET_SCORE).default(TARGET_SCORE),
  visibility: z.enum(VISIBILITIES).default(VISIBILITY.PRIVATE)
})

export const joinRoomSchema = z.object({
  roomId: z.string().min(1),
  name: z.string().trim().min(1).max(20)
})

export const teamSchema = z.object({ team: z.enum(TEAMS) })
export const readySchema = z.object({ ready: z.boolean() })
export const swapSchema = z.object({ seatId: z.string().min(1) })
export const swapReplySchema = z.object({ seatId: z.string().min(1), accept: z.boolean() })

// See docs/DECISIONS.md#seat-ids-are-public-tokens-are-secret
export const reconnectSchema = z.object({
  roomId: z.string().min(1),
  token: z.string().min(1)
})

export const rematchSchema = z.object({ swapPartners: z.boolean() })

export const playSchema = z.object({
  cardId: z.string().min(1),
  tableCardIds: z.array(z.string().min(1)).max(DECK_SIZE).default([])
})

export const pauseSchema = z.object({ paused: z.boolean() })
