// Running games, one JSON snapshot per room, so they survive a restart.
// See docs/DECISIONS.md#running-games-are-saved-after-every-change
export default class RoomStore {
  #db

  constructor ({ db }) { this.#db = db }

  save (room) {
    this.#db.prepare(`
      INSERT INTO live_rooms (id, data, updated_at) VALUES (?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
    `).run(room.id, JSON.stringify(room.snapshot()), Date.now())
  }

  delete (roomId) {
    this.#db.prepare('DELETE FROM live_rooms WHERE id = ?').run(roomId)
  }

  // Raw rows: the caller parses, so one corrupt row cannot hide the others
  loadAll () {
    return this.#db.prepare('SELECT id, data FROM live_rooms ORDER BY updated_at').all()
  }
}
