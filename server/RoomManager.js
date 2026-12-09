import { randomUUID } from 'node:crypto'
import Room from './Room.js'
import StallClock from './StallClock.js'
import { config } from './config.js'

export default class RoomManager {
  constructor ({
    rng = Math.random,
    newId = () => randomUUID().slice(0, 8),
    graceMs = config.roomGraceMs,
    turnTimeoutMs = config.turnTimeoutMs,
    turnPauseMaxMs = config.turnPauseMaxMs,
    onChange = () => {},
    onAbandon = () => {},
    onStallChange = () => {}
  } = {}) {
    this.rng = rng
    this.newId = newId
    this.graceMs = graceMs
    this.turnTimeoutMs = turnTimeoutMs
    this.turnPauseMaxMs = turnPauseMaxMs
    this.rooms = new Map()
    this.timers = new Map() // room id -> cleanup timer
    this.stalls = new Map() // room id -> { seatId, timer } for a seat on turn that dropped
    this.stalls = new Map() // room id -> StallClock for a seat on turn that dropped
    this.onChange = onChange
    this.onAbandon = onAbandon
    this.onStallChange = onStallChange
  }

  create (capacity, { targetScore, visibility } = {}) {
    const room = new Room(this.newId(), capacity, { rng: this.rng, targetScore, visibility })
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
    this._clearStall(roomId)
    this.rooms.delete(roomId)
  }

  // Call after every connect or disconnect in a room
  refresh (room) {
    this._reconcile(room)
    this._reconcileStall(room)
    this.onChange()
  }

  // Call after every play: the new seat on turn may be one that already dropped
  watch (room) {
    this._reconcileStall(room)
  }

  // What the clients need to draw the countdown, or null when nobody is being waited for
  stallFor (room) {
    return this.stalls.get(room.id)?.snapshot() ?? null
  }

  // Any connected seat may pause or resume. The seat being waited for is offline anyway.
  setStallPaused (room, seatId, paused) {
    const clock = this.stalls.get(room.id)
    if (!clock) throw new Error('Nobody is being waited for')
    if (paused) clock.pause(seatId)
    else clock.resume()
  }

  // One timer per stalled room, tied to the seat that is holding the game up.
  // A different seat on turn restarts it, a seat that comes back clears it.
  _reconcileStall (room) {
    if (!this.rooms.has(room.id)) return

    const seat = room.stalledSeat
    if (!seat) return this._clearStall(room.id)
    if (this.stalls.get(room.id)?.seatId === seat.id) return

    this._clearStall(room.id)
    this.stalls.set(room.id, new StallClock({
      seatId: seat.id,
      durationMs: this.turnTimeoutMs,
      maxPauseMs: this.turnPauseMaxMs,
      onExpire: () => this._abandon(room),
      onChange: () => this.onStallChange(room)
    }))
  }

  _clearStall (roomId) {
    this.stalls.get(roomId)?.stop()
    this.stalls.delete(roomId)
  }

  _abandon (room) {
    this._clearStall(room.id)
    if (!room.isStalled) return

    const dropped = room.abandon()
    this.refresh(room) // an empty lobby is removed here, a lobby with players is listed again
    this.onAbandon(room, dropped)
  }

  _reconcile (room) {
    if (!this.rooms.has(room.id)) return

    if (room.connectedCount > 0) {
      clearTimeout(this.timers.get(room.id))
      this.timers.delete(room.id)
      return
    }

    // See docs/DECISIONS.md#room-cleanup
    if (room.isLobby) {
      if (room.isEmpty) this.remove(room.id)
      return
    }

    // See docs/DECISIONS.md#room-cleanup
    if (this.timers.has(room.id)) return
    const timer = setTimeout(() => this.remove(room.id), this.graceMs)
    timer.unref()
    this.timers.set(room.id, timer)
  }
}
