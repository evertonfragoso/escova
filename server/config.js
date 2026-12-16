// Server settings. See docs/DECISIONS.md#server-settings-live-in-serverconfigjs
const env = process.env

export const config = Object.freeze({
  // See docs/DECISIONS.md#accounts-are-optional-and-live-in-sqlite
  dbFile: env.DB_FILE || 'data/escova.db',
  port: Number(env.PORT) || 3000,
  // See docs/DECISIONS.md#room-cleanup
  roomGraceMs: Number(env.ROOM_GRACE_MS) || 10 * 60 * 1000,
  // See docs/DECISIONS.md#abandoned-games
  turnTimeoutMs: Number(env.TURN_TIMEOUT_MS) || 2 * 60 * 1000,
  turnPauseMaxMs: Number(env.TURN_PAUSE_MAX_MS) || 5 * 60 * 1000
})
