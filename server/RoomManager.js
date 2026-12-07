import { randomUUID } from 'node:crypto'
import Room from './Room.js'
import { config } from './config.js'

export default class RoomManager {
  constructor ({ rng = Math.random, newId = () => randomUUID().slice(0, 8), graceMs = config.roomGraceMs, onChange = () => {} } = {}) {
    this.rng = rng
    this.newId = newId
    this.graceMs = graceMs
    this.rooms = new Map()
    this.timers = new Map()
    this.onChange = onChange
  }

  create (capacity, { targetScore, visibility } = {}) {
    const room = new Room(this.newId(), capacity, { rng: this.rng, targetScore , visibility})
    this.rooms.set(room.id, room)
    return room
  }

  listPublic () {
    return [...this.rooms.values()].filter(r => r.isListed).map(r => r.summary())
  }

  get (roomId) {
    const room = this.rooms.get(roomId)
    if (!room) throw new Error('Room not found')
    return room
  }

  remove (roomId) {
    clearTimeout(this.timers.get(roomId))
    this.timers.delete(roomId)
    this.rooms.delete(roomId)
  }

  // Call after every connect or disconnect in a room
  refresh (room) {
    this._reconcile(room)
    this.onChange()
  }

  _reconcile (room) {
    if (!this.rooms.has(room.id)) return

    if (room.connectedCount > 0) {
      clearTimeout(this.timers.get(room.id))
      this.timers.delete(room.id)
      return
    }

    // See docs/DECISIONS.md#room-cleanup
    if (!room.started) {
      if (room.players.length === 0) this.remove(room.id)
      return
    }

    // See docs/DECISIONS.md#room-cleanup
    if (this.timers.has(room.id)) return
    const timer = setTimeout(() => this.remove(room.id), this.graceMs)
    timer.unref()
    this.timers.set(room.id, timer)
  }
}
