import { randomUUID } from 'node:crypto'
import createBot from './bots/createBot.js'
import Game from '../shared/engine/Game.js'
import Player from '../shared/engine/Player.js'
import {
  BOT_DIFFICULTIES,
  MAX_TARGET_SCORE,
  MIN_TARGET_SCORE,
  PLAYER_COUNTS,
  TARGET_SCORE,
  TEAMS,
  VISIBILITY,
  VISIBILITIES
} from '../shared/constants.js'

const BOT_NAMES = [
  'Ana', 'Beatriz', 'Bruno', 'Caio', 'Clara',
  'Daniel', 'Diana', 'Eduardo', 'Elisa', 'Felipe',
  'Gabriel', 'Helena', 'Igor', 'Isabel', 'Joana',
  'Lucas', 'Luisa', 'Marco', 'Mariana', 'Miguel',
  'Nina', 'Pedro', 'Rafael', 'Sofia', 'Tiago'
]

export default class Room {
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
    this.creatorSeatId = null
    this.game = null
    this.nextSeat = 1
    this.roundReady = null
    this.accountIds = new Map() // seat id -> account id, for seats held by a signed-in player
    this.ready = new Set() // seat ids that checked "ready" in the lobby. See docs/DECISIONS.md#team-choice-and-ready-flags-live-in-room
    this.swaps = new Map() // requester seat id -> { to, status: 'pending' | 'declined' }
    this.tokens = new Map() // secret token -> seat id. See docs/DECISIONS.md#seat-ids-are-public-tokens-are-secret
    this.sockets = new Map() // seat id -> live socket id (absent = disconnected)
    this.rematchVotes = new Map() // seat id -> swap vote after the game. See docs/RULES.md#after-the-game
    this.abandonPoll = null // { by, status: 'pending' | 'declined', declinedBy, votes: Map }. See docs/RULES.md#leaving-a-game
  }

  static _isValidPlayerCount (n) { return PLAYER_COUNTS.includes(n) }
  static _isValidTargetScore (n) { return (Number.isInteger(n) && n >= MIN_TARGET_SCORE && n <= MAX_TARGET_SCORE) }
  static _isValidVisibility (v) { return VISIBILITIES.includes(v) }
  // Every seat comes back offline. Tokens and accounts find their seat again.
  static restore (data, { rng = Math.random } = {}) {
    const room = new Room(data.id, data.capacity, { rng, targetScore: data.targetScore, visibility: data.visibility })
    room.nextSeat = data.nextSeat
    room.game = Game.restore(data.game, rng)
    room.players = room.game.players.map(player => {
      if (!player.isBot) return player

      const bot = createBot(player.id, player.name, player.team, player.difficulty, rng)
      Object.assign(bot, player)
      return bot
    })
    room.game.players = room.players
    if (room.game.round) room.game.round.players = room.players
    room.creatorSeatId = data.creatorSeatId ?? room.players.find(p => !p.isBot)?.id ?? null
    room.tokens = new Map(data.tokens)
    room.accountIds = new Map(data.accountIds)
    room.rematchVotes = new Map(data.rematchVotes)
    return room
  }

  get isEmpty () { return this.players.length === 0 }
  get isPublic () { return this.visibility === VISIBILITY.PUBLIC }
  get isLobby () { return !this.started }
  get isFull () { return this.players.length === this.capacity }
  get started () { return this.game !== null }
  get connectedCount () { return this.sockets.size }
  get disconnectedSeats () { return this.players.filter(p => !this.isConnected(p.id)) }
  get seatOnTurn () { return this.game?.round?.currentPlayer ?? null }
  // Somebody is offline in a game that is still running, so the others may end it. See docs/RULES.md#leaving-a-game
  get canAbandon () { return this.started && !this.game.isOver && this.disconnectedSeats.length > 0 }
  get stalledSeat () { return this.isStalled ? this.seatOnTurn : null }
  get teamCapacity () { return this.capacity / 2 }
  // Shown in the public list only while someone can still join. See docs/RULES.md#lobby
  get isListed () { return this.isPublic && this.isLobby && !this.isFull && !this.isEmpty }
  // Only public games time out. Friends in a private room can wait as long as they like. See docs/RULES.md#disconnects
  get isStalled () {
    return this.isPublic && this.started && !this.game.isOver && !this.isConnected(this.seatOnTurn.id)
  }

  isConnected (seatId) { return Boolean(this._find(seatId)?.isBot || this.sockets.has(seatId)) }
  teamSize (team) { return this.players.filter(p => p.team === team).length }
  hasRoomIn (team) { return this.teamSize(team) < this.teamCapacity }
  socketIdOf (seatId) { return this.sockets.get(seatId) }

  summary () {
    return {
      id: this.id,
      capacity: this.capacity,
      targetScore: this.targetScore,
      players: this.players.length,
      host: this._find(this.creatorSeatId)?.name ?? this.players[0].name
    }
  }

  // Only a started room is saved: a lobby has no seat worth keeping once its sockets are gone.
  // See docs/DECISIONS.md#running-games-are-saved-after-every-change
  snapshot () {
    return {
      id: this.id,
      capacity: this.capacity,
      targetScore: this.targetScore,
      visibility: this.visibility,
      nextSeat: this.nextSeat,
      creatorSeatId: this.creatorSeatId,
      tokens: [...this.tokens],
      accountIds: [...this.accountIds],
      rematchVotes: [...this.rematchVotes],
      game: this.game.snapshot()
    }
  }

  // A public game whose seat on turn never came back: no result, and the room reopens as a lobby.
  // See docs/RULES.md#disconnects
  abandon () {
    if (!this.canAbandon) throw new Error('Game is not stalled')
    const dropped = this.disconnectedSeats
    dropped.forEach(p => this.removePlayer(p.id))
    this.players.forEach(p => p.reset())
    this.ready = new Set(this.players.filter(p => p.isBot).map(p => p.id))
    this.game = null
    this.rematchVotes = new Map()
    this.abandonPoll = null
    return { seatIds: dropped.map(p => p.id), names: dropped.map(p => p.name) }
  }

  // A seat gives up: its team loses. See docs/RULES.md#leaving-a-game
  forfeit (seatId) {
    if (!this.started) throw new Error('Game has not started')
    this._seated(seatId)
    this.game.forfeitBy(seatId)
    this.abandonPoll = null
  }

  // Connected seats vote to end a game that an offline seat is holding up. Every connected seat must agree.
  // See docs/RULES.md#leaving-a-game
  proposeAbandon (seatId) {
    const player = this._seated(seatId)
    if (!this.canAbandon) throw new Error('Nobody is offline')
    if (player.isBot || !this.isConnected(seatId)) throw new Error('Only a connected human seat can propose')
    if (this.abandonPoll?.status === 'pending') throw new Error('A vote is already open')
    this.abandonPoll = { by: seatId, status: 'pending', declinedBy: null, votes: new Map([[seatId, true]]) }
  }

  voteAbandon (seatId, agree) {
    const poll = this.abandonPoll
    if (poll?.status !== 'pending') throw new Error('No vote is open')
    const player = this._seated(seatId)
    if (player.isBot || !this.isConnected(seatId)) throw new Error('Only a connected human seat can vote')
    if (agree) poll.votes.set(seatId, true)
    else Object.assign(poll, { status: 'declined', declinedBy: seatId })
  }

  // The proposer withdraws a pending vote, anyone dismisses a declined one
  cancelAbandonPoll (seatId) {
    const poll = this.abandonPoll
    if (!poll) return
    if (poll.status === 'pending' && poll.by !== seatId) throw new Error('Only the proposer can cancel the vote')
    this.abandonPoll = null
  }

  // The vote is moot once everybody is back or the game is over
  prunePoll () {
    if (this.abandonPoll && !this.canAbandon) this.abandonPoll = null
  }

  get abandonPollPassed () {
    const poll = this.abandonPoll
    if (poll?.status !== 'pending') return false
    const connected = this.players.filter(p => !p.isBot && this.isConnected(p.id))
    return connected.length > 0 && connected.every(p => poll.votes.has(p.id))
  }

  _abandonPollView () {
    const poll = this.abandonPoll
    if (!poll) return null
    const connected = this.players.filter(p => !p.isBot && this.isConnected(p.id)).map(p => p.id)
    return {
      by: poll.by,
      status: poll.status,
      declinedBy: poll.declinedBy,
      agreed: connected.filter(id => poll.votes.has(id)),
      waiting: connected.filter(id => !poll.votes.has(id))
    }
  }

  // See docs/RULES.md#players-and-teams
  join (name, socketId, accountId = null) {
    if (this.started) throw new Error('Game already started')
    if (this.isFull) throw new Error('Room is full')
    if (accountId !== null && this.seatOfAccount(accountId)) throw new Error('Account already seated in this room')

    const seatId = `p${this.nextSeat++}`
    const token = randomUUID()
    this.players.push(new Player(seatId, name, this._emptierTeam()))
    this.creatorSeatId ??= seatId
    this.tokens.set(token, seatId)
    this.sockets.set(seatId, socketId)
    if (accountId !== null) this.accountIds.set(seatId, accountId)
    return { seatId, token }
  }

  // Lobby: only the room creator can add bots.
  addBot (creatorSeatId, team, difficulty) {
    this._assertLobby()
    this._assertCreator(creatorSeatId)
    if (!TEAMS.includes(team)) throw new Error('Invalid team')
    if (!BOT_DIFFICULTIES.includes(difficulty)) throw new Error('Invalid bot difficulty')
    if (this.isFull) throw new Error('Room is full')
    if (!this.hasRoomIn(team)) throw new Error('Team is full')

    const usedNames = new Set(this.players.map(player => player.name))
    const availableNames = BOT_NAMES.filter(name => !usedNames.has(`${name} (Bot)`))
    const names = availableNames.length ? availableNames : BOT_NAMES
    const name = `${names[Math.floor(this.rng() * names.length)]} (Bot)`
    const seatId = `p${this.nextSeat++}`

    this.players.push(createBot(seatId, name, team, difficulty, this.rng))
    this.ready.add(seatId)
    this._startIfReady()
    return seatId
  }

  // Lobby: only the room creator can remove bots.
  removeBot (creatorSeatId, botSeatId) {
    this._assertLobby()
    this._assertCreator(creatorSeatId)
    const bot = this._seated(botSeatId)
    if (!bot.isBot) throw new Error('Seat is not a bot')
    this.removePlayer(botSeatId)
  }

  // Lobby: only the room creator can change visibility.
  setVisibility (creatorSeatId, visibility) {
    this._assertLobby()
    this._assertCreator(creatorSeatId, 'change room visibility')
    if (!Room._isValidVisibility(visibility)) throw new Error(`Visibility must be ${VISIBILITIES.join(' or ')}`)
    this.visibility = visibility
  }

  _assertCreator (seatId, action = 'manage bots') {
    if (seatId !== this.creatorSeatId) throw new Error(`Only the room creator can ${action}`)
  }

  _startIfReady () {
    if (this.isFull && this.players.every(player => this.ready.has(player.id))) this._start()
  }

  seatOfAccount (accountId) {
    for (const [seatId, id] of this.accountIds) {
      if (id === accountId) return seatId
    }
    return null
  }

  // Lobby: move to a team with a free slot
  chooseTeam (seatId, team) {
    this._assertLobby()
    const player = this._seated(seatId)
    if (player.team === team) return
    if (!this.hasRoomIn(team)) throw new Error('Team is full')

    player.team = team
    this._teamsChanged([seatId])
  }

  // Lobby: the game starts when the room is full and every seat is ready. See docs/RULES.md#lobby
  setReady (seatId, ready) {
    this._assertLobby()
    this._seated(seatId)
    if (ready) this.ready.add(seatId)
    else this.ready.delete(seatId)
    this._startIfReady()
  }

  // Lobby: ask an opponent to trade teams. They answer with respondToSwap. See docs/RULES.md#players-and-teams
  requestSwap (seatId, withSeatId) {
    this._assertLobby()
    const asker = this._seated(seatId)
    const target = this._seated(withSeatId)
    if (asker.isBot) throw new Error('Bots cannot request swaps')
    if (asker.team === target.team) throw new Error('Can only swap with an opponent')
    if (this._swapViewFor(seatId).incoming.length) throw new Error('Cannot request a swap while you have an incoming request')
    if (this.swaps.get(seatId)?.status === 'pending') throw new Error('You already have a pending swap request')
    if ([...this.swaps.values()].some(request => request.to === withSeatId && request.status === 'pending')) {
      throw new Error('That player already has a pending swap request')
    }

    if (target.isBot) {
      this._swapTeams(seatId, withSeatId)
      return
    }
    this.swaps.set(seatId, { to: withSeatId, status: 'pending' })
  }

  respondToSwap (seatId, fromSeatId, accept) {
    this._assertLobby()
    const request = this.swaps.get(fromSeatId)
    if (request?.to !== seatId || request.status !== 'pending') throw new Error('No swap request from that player')

    if (accept) this._swapTeams(fromSeatId, seatId)
    else request.status = 'declined' // stays visible to the asker until they dismiss it or ask again
  }

  // Cancels a pending request or dismisses a declined one
  cancelSwap (seatId) {
    this.swaps.delete(seatId)
  }

  _assertLobby () {
    if (this.started) throw new Error('Game already started')
  }

  _find (seatId) { return this.players.find(p => p.id === seatId) }

  _seated (seatId) {
    const player = this._find(seatId)
    if (!player) throw new Error('Not seated in this room')
    return player
  }

  // The team with fewer players, A on a tie
  _emptierTeam () {
    return TEAMS.reduce((best, team) => (this.teamSize(team) < this.teamSize(best) ? team : best))
  }

  _swapTeams (firstId, secondId) {
    const first = this._seated(firstId)
    const second = this._seated(secondId)
    ;[first.team, second.team] = [second.team, first.team]
    this._teamsChanged([firstId, secondId])
  }

  // A team change un-readies the movers and kills requests that no longer make sense
  _teamsChanged (seatIds) {
    seatIds.forEach(id => this.ready.delete(id))
    this.swaps.delete(seatIds[0])
    this._pruneSwaps()
  }

  _pruneSwaps () {
    for (const [from, { to }] of this.swaps) {
      const asker = this._find(from)
      const target = this._find(to)
      if (!asker || !target || asker.team === target.team) this.swaps.delete(from)
    }
  }

  // Seats alternate teams (A, B, A, B), so partners sit across the table.
  // See docs/RULES.md#players-and-teams
  _seatedByTeam () {
    const [first, second] = TEAMS.map(team => this.players.filter(p => p.team === team))
    return first.flatMap((player, i) => [player, second[i]])
  }

  _swapViewFor (seatId) {
    return {
      incoming: [...this.swaps]
        .filter(([, request]) => request.to === seatId && request.status === 'pending')
        .map(([from]) => from),
      outgoing: this.swaps.get(seatId) ?? null
    }
  }

  // See docs/DECISIONS.md#one-socket-per-seat
  reconnect (token, socketId) {
    const seatId = this.tokens.get(token)
    if (!seatId) throw new Error('Unknown player token')
    this.reattach(seatId, socketId)
    return seatId
  }

  // Puts a seat on a new socket. The old socket, if still alive, stops being the seat's owner.
  reattach (seatId, socketId) {
    this.sockets.set(seatId, socketId)
  }

  // What the history keeps about a game. Call while the game and its seats still exist. See docs/RULES.md#accounts
  gameRecord (status) {
    const pointsOf = seatId => this.game.history
      .reduce((n, round) => n + (round.players.find(p => p.id === seatId)?.points ?? 0), 0)
    return {
      status,
      capacity: this.capacity,
      targetScore: this.targetScore,
      winner: this.game.winner,
      scores: { ...this.game.scores },
      players: this.players.map(p => ({
        seatId: p.id,
        name: p.name,
        team: p.team,
        accountId: this.accountIds.get(p.id) ?? null,
        points: pointsOf(p.id)
      }))
    }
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

  // Removes a seat and its token. Used for lobby leaves and for leaving a finished game.
  removePlayer (seatId) {
    this.players = this.players.filter(p => p.id !== seatId)
    for (const [token, seat] of this.tokens) {
      if (seat === seatId) this.tokens.delete(token)
    }
    this.sockets.delete(seatId)
    this.ready.delete(seatId)
    this.swaps.delete(seatId)
    this.accountIds.delete(seatId)
    if (this.creatorSeatId === seatId) {
      this.creatorSeatId = this.players.find(player => !player.isBot)?.id ?? null
    }
    this._pruneSwaps()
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
    for (const bot of this.players.filter(p => p.isBot)) this.rematchVotes.set(bot.id, swapPartners)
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
      const [, second, third] = this.players
      ;[second.team, third.team] = [third.team, second.team] // gives every player a new partner
    }
    this.rematchVotes = new Map()
    this._start()
  }

  _start () {
    this.players = this._seatedByTeam()
    this.ready.clear()
    this.swaps.clear()
    this.abandonPoll = null
    this.roundReady = null
    this.game = new Game(this.players, { rng: this.rng, targetScore: this.targetScore })
    this.game.startRound()
  }

  play (seatId, cardId, tableCardIds = []) {
    if (!this.started) throw new Error('Game has not started')
    if (this.roundReady) throw new Error('Waiting for players to continue')
    // The engine enforces turn order, so nobody can play for a disconnected seat. See docs/RULES.md#disconnects
    const summary = this.game.play(seatId, cardId, tableCardIds)
    // Wait for every connected human to close the round-over dialog before dealing the next round.
    if (summary && !this.game.isOver) {
      this.roundReady = new Set()
      for (const p of this.players) {
        if (p.isBot) this.roundReady.add(p.id)
      }
      this._startNextRoundIfReady()
    }
    return summary
  }

  setRoundReady (seatId) {
    if (!this.started || !this.roundReady) return false
    this._seated(seatId)
    this.roundReady.add(seatId)
    return this._startNextRoundIfReady()
  }

  _startNextRoundIfReady () {
    if (!this.roundReady) return false
    const allReady = this.players.every(p => p.isBot || !this.isConnected(p.id) || this.roundReady.has(p.id))
    if (!allReady) return false
    this.roundReady = null
    this.game.startRound()
    return true
  }

  // See docs/DECISIONS.md#each-seat-gets-its-own-view
  stateFor (seatId, stall = null) {
    const base = {
      capacity: this.capacity,
      players: this.players.map(p => ({
        ...p.toPublicJSON(),
        connected: p.isBot || this.isConnected(p.id),
        ready: this.ready.has(p.id)
      })),
      roomId: this.id,
      started: this.started,
      isCreator: seatId === this.creatorSeatId,
      swap: this._swapViewFor(seatId),
      targetScore: this.targetScore,
      visibility: this.visibility,
      you: seatId
    }
    if (!this.started) return base

    return {
      ...base,
      abandonPoll: this._abandonPollView(),
      forfeit: this.game.forfeit,
      history: this.game.history,
      rematch: { votes: Object.fromEntries(this.rematchVotes), capacity: this.capacity },
      round: this.game.round.viewFor(seatId),
      scores: this.game.scores,
      stall,
      waitingNextRound: Boolean(this.roundReady),
      winner: this.game.winner
    }
  }
}
