import { randomUUID } from 'node:crypto'
import Game from '../shared/engine/Game.js'
import Player from '../shared/engine/Player.js'
import {
  MAX_TARGET_SCORE,
  MIN_TARGET_SCORE,
  PLAYER_COUNTS,
  TARGET_SCORE,
  VISIBILITY,
  VISIBILITIES
} from '../shared/constants.js'

export default class Room {
  static _isValidPlayerCount (n) { return PLAYER_COUNTS.includes(n) }
  static _isValidTargetScore (n) { return (Number.isInteger(n) && n >= MIN_TARGET_SCORE && n <= MAX_TARGET_SCORE) }
  static _isValidVisibility (v) { return VISIBILITIES.includes(v) }

  constructor (id, capacity, { rng = Math.random, targetScore = TARGET_SCORE, visibility = VISIBILITY.PRIVATE } = {}) {
    if (!Room._isValidPlayerCount(capacity)) throw new Error(`Room capacity must be ${PLAYER_COUNTS.join(' or ')}`)
    if (!Room._isValidTargetScore(targetScore)) throw new Error(`Target score must be ${MIN_TARGET_SCORE} to ${MAX_TARGET_SCORE}`)
    if (!Room._isValidVisibility(visibility)) throw new Error(`Visibility must be ${VISIBILITIES.join(' or ')}`)

    this.visibility = visibility
    this.targetScore = targetScore
    this.id = id
    this.capacity = capacity
    this.rng = rng
    this.players = []
    this.game = null
    this.nextSeat = 1
    this.tokens = new Map() // secret token -> seat id
    this.sockets = new Map() // seat id -> live socket id (absent = disconnected)
    this.rematchVotes = new Map() // seat id -> swap vote after the game. See docs/RULES.md#after-the-game
  }

  get isEmpty () { return this.players.length === 0 }
  get isPublic () { return this.visibility === VISIBILITY.PUBLIC }
  get isLobby () { return !this.started }
  isConnected (seatId) { return this.sockets.has(seatId) }

  // Shown in the public list only while someone can still join
  get isListed () { return this.isPublic && this.isLobby && !this.isFull && !this.isEmpty }

  summary () {
    return {
      id: this.id,
      capacity: this.capacity,
      targetScore: this.targetScore,
      players: this.players.length,
      host: this.players[0].name
    }
  }

  get isFull () { return this.players.length === this.capacity }
  get started () { return this.game !== null }
  get connectedCount () { return this.sockets.size }
  get disconnectedSeats () { return this.players.filter(p => !this.isConnected(p.id)) }
  get seatOnTurn () { return this.game?.round?.currentPlayer ?? null }

  // Only public games time out. Friends in a private room can wait as long as they like.
  get isStalled () {
    return this.isPublic && this.started && !this.game.isOver && !this.isConnected(this.seatOnTurn.id)
  }

  get stalledSeat () { return this.isStalled ? this.seatOnTurn : null }

  // A public game whose seat on turn never came back: no result, and the room reopens as a lobby.
  // See docs/RULES.md#disconnects
  abandon () {
    if (!this.isStalled) throw new Error('Game is not stalled')
    const dropped = this.disconnectedSeats
    dropped.forEach(p => this.removePlayer(p.id))
    this.players.forEach(p => p.reset())
    this.game = null
    this.rematchVotes = new Map()
    return { seatIds: dropped.map(p => p.id), names: dropped.map(p => p.name) }
  }

  // See docs/RULES.md#players-and-teams
  join (name, socketId) {
    if (this.started) throw new Error('Game already started')
    if (this.isFull) throw new Error('Room is full')

    const seatId = `p${this.nextSeat++}`
    const token = randomUUID()
    this.players.push(new Player(seatId, name))
    this.tokens.set(token, seatId)
    this.sockets.set(seatId, socketId)

    // See docs/RULES.md#lobby
    if (this.isFull) this._start()
    return { seatId, token }
  }

  // See docs/DECISIONS.md#one-socket-per-seat
  reconnect (token, socketId) {
    const seatId = this.tokens.get(token)
    if (!seatId) throw new Error('Unknown player token')
    this.sockets.set(seatId, socketId)
    return seatId
  }

  // Returns the seat whose socket dropped. See docs/DECISIONS.md#one-socket-per-seat
  detach (socketId) {
    for (const [seatId, sid] of this.sockets) {
      if (sid === socketId) {
        this.sockets.delete(seatId)
        return seatId
      }
    }
    return null
  }

  socketIdOf (seatId) { return this.sockets.get(seatId) }

  // Removes a seat and its token. Used for lobby leaves and for leaving a finished game.
  removePlayer (seatId) {
    this.players = this.players.filter(p => p.id !== seatId)
    for (const [token, seat] of this.tokens) {
      if (seat === seatId) this.tokens.delete(token)
    }
    this.sockets.delete(seatId)
  }

  // Lobby: just free the seat. Finished game: see leaveFinished.
  leave (seatId) {
    if (this.started) return this.leaveFinished(seatId)
    this.removePlayer(seatId)
  }

  // See docs/RULES.md#after-the-game
  leaveFinished (seatId) {
    if (!this.game?.isOver) throw new Error('Can only leave a finished game')
    this.removePlayer(seatId)
    this.game = null
    this.rematchVotes = new Map()
  }

  // See docs/RULES.md#after-the-game
  requestRematch (seatId, swapPartners) {
    if (!this.game?.isOver) throw new Error('Game is not over')
    if (!this.players.some(p => p.id === seatId)) throw new Error('Not seated in this room')

    this.rematchVotes.set(seatId, swapPartners)
    const everyoneVoted = this.players.length === this.capacity &&
      this.players.every(p => this.rematchVotes.has(p.id))
    if (everyoneVoted) {
      const swap = this.capacity === 4 && [...this.rematchVotes.values()].every(Boolean)
      this._restart(swap)
    }
  }

  // See docs/RULES.md#after-the-game
  _restart (swap) {
    if (swap) {
      const [a, b, c, d] = this.players
      this.players = [a, c, b, d]
    }
    this.rematchVotes = new Map()
    this._start()
  }

  _start () {
    this.game = new Game(this.players, { rng: this.rng, targetScore: this.targetScore })
    this.game.startRound()
  }

  play (seatId, cardId, tableCardIds = []) {
    if (!this.started) throw new Error('Game has not started')
    // See docs/RULES.md#disconnects
    const summary = this.game.play(seatId, cardId, tableCardIds)
    // See docs/RULES.md#turns-and-rounds
    if (summary && !this.game.isOver) this.game.startRound()
    return summary
  }

  // See docs/DECISIONS.md#each-seat-gets-its-own-view
  stateFor (seatId, stall = null) {
    const base = {
      roomId: this.id,
      capacity: this.capacity,
      targetScore: this.targetScore,
      started: this.started,
      you: seatId,
      visibility: this.visibility,
      players: this.players.map(p => ({
        ...p.toPublicJSON(),
        connected: this.isConnected(p.id)
      }))
    }
    if (!this.started) return base

    return {
      ...base,
      scores: this.game.scores,
      winner: this.game.winner,
      history: this.game.history,
      stall,
      rematch: { votes: Object.fromEntries(this.rematchVotes), capacity: this.capacity },
      round: this.game.round.viewFor(seatId)
    }
  }
}
