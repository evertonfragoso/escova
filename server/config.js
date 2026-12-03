// Server settings. See docs/DECISIONS.md#server-settings-live-in-serverconfigjs
const env = process.env

export const config = Object.freeze({
  port: Number(env.PORT) || 3000,
  // See docs/DECISIONS.md#room-cleanup
  roomGraceMs: Number(env.ROOM_GRACE_MS) || 10 * 60 * 1000
})
