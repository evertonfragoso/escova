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
    unjoinedMs = config.unjoinedRoomMs,
    store = null,
    onChange = () => {},
    onAbandon = () => {},
    onStallChange = () => {}
  } = {}) {
    this.rng = rng
    this.newId = newId
    this.graceMs = graceMs
    this.turnTimeoutMs = turnTimeoutMs
    this.turnPauseMaxMs = turnPauseMaxMs
    this.unjoinedMs = unjoinedMs
    this.store = store
    this.rooms = new Map()
    this.timers = new Map() // room id -> cleanup timer
    this.stalls = new Map() // room id -> StallClock for a seat on turn that dropped
    this.onChange = onChange
    this.onAbandon = onAbandon
    this.onStallChange = onStallChange
  }

  create (capacity, { targetScore, visibility } = {}) {
    const room = new Room(this.newId(), capacity, { rng: this.rng, targetScore, visibility })
    this.rooms.set(room.id, room)
    this._expireIfUnjoined(room)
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
    this.store?.delete(roomId)
    this.rooms.delete(roomId)
  }

  // Call after every connect, disconnect, leave or ready in a room. It also publishes the public room list.
  // See docs/DECISIONS.md#public-rooms-are-pushed-through-a-lobby-channel
  refresh (room) {
    this._reconcile(room)
    this._reconcileStall(room)
    this._checkPoll(room)
    this._persist(room)
    this.onChange()
  }

  // Call after every play: the new seat on turn may be one that already dropped
  watch (room) {
    this._reconcileStall(room)
    this._persist(room)
  }

  // See docs/RULES.md#leaving-a-game
  proposeAbandon (room, seatId) {
    room.proposeAbandon(seatId)
    this._checkPoll(room)
  }

  voteAbandon (room, seatId, agree) {
    room.voteAbandon(seatId, agree)
    this._checkPoll(room)
  }

  // What the clients need to draw the countdown, or null when nobody is being waited for
  stallFor (room) {
    return this.stalls.get(room.id)?.snapshot() ?? null
  }

  // Any connected seat may pause or resume. The seat being waited for is offline anyway. See docs/RULES.md#disconnects
  setStallPaused (room, seatId, paused) {
    const clock = this.stalls.get(room.id)
    if (!clock) throw new Error('Nobody is being waited for')
    if (paused) clock.pause(seatId)
    else clock.resume()
  }

  seatOf (accountId) {
    for (const room of this.rooms.values()) {
      const seatId = room.seatOfAccount(accountId)
      if (seatId) return { room, seatId }
    }
    return null
  }

  // Brings back the games that were running when the server stopped. Every seat starts offline,
  // so refresh starts the grace timer, and the turn timer for a public game.
  // See docs/DECISIONS.md#running-games-are-saved-after-every-change
  restore () {
    if (!this.store) return
    for (const { id, data } of this.store.loadAll()) {
      try {
        const room = Room.restore(JSON.parse(data), { rng: this.rng })
        this.rooms.set(room.id, room)
        this.refresh(room)
      } catch (err) {
        console.error(`Dropping saved room ${id}: ${err.message}`)
        this.store.delete(id)
      }
    }
  }

  // refresh() only runs on join, leave and disconnect, so a room made but never joined
  // (failed join, abusive client) would stay forever. Compare the room itself: ids can repeat in tests.
  // See docs/DECISIONS.md#room-cleanup
  _expireIfUnjoined (room) {
    const timer = setTimeout(() => {
      if (this.rooms.get(room.id) === room && room.isEmpty && room.isLobby) this.remove(room.id)
    }, this.unjoinedMs)
    timer.unref()
  }

  // A started room is saved, anything else (lobby, removed) is not. A storage problem never stops a game.
  // See docs/DECISIONS.md#running-games-are-saved-after-every-change
  _persist (room) {
    if (!this.store || !this.rooms.has(room.id)) return
    try {
      if (room.started) this.store.save(room)
      else this.store.delete(room.id)
    } catch (err) {
      console.error(`Could not save room ${room.id}: ${err.message}`)
    }
  }

  // One timer per stalled room, tied to the seat that is holding the game up.
  // A different seat on turn restarts it, a seat that comes back clears it.
  // See docs/DECISIONS.md#abandoned-games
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

  // Ends the game when every connected seat agreed to it
  _checkPoll (room) {
    room.prunePoll()
    if (room.abandonPollPassed) this._abandon(room, 'vote')
  }

  _abandon (room, reason = 'timeout') {
    this._clearStall(room.id)
    if (reason === 'timeout' ? !room.isStalled : !room.canAbandon) return

    const record = room.gameRecord('abandoned') // before abandon() removes the seats
    const dropped = room.abandon()
    this.refresh(room) // an empty lobby is removed here, a lobby with players is listed again
    this.onAbandon(room, { ...dropped, reason }, record)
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
      if (!room.players.some(player => !player.isBot)) this.remove(room.id)
      return
    }

    // See docs/DECISIONS.md#room-cleanup
    if (this.timers.has(room.id)) return
    const timer = setTimeout(() => this.remove(room.id), this.graceMs)
    timer.unref()
    this.timers.set(room.id, timer)
  }
}
