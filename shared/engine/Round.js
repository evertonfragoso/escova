import Card from './Card.js'
import Deck from './Deck.js'
import { isValidCapture, isEscova } from './rules.js'
import { HAND_SIZE, START_TABLE_SIZE, PLAYER_COUNTS, TAKE_SUM } from '../constants.js'

export default class Round {
  // players: array of Player, already ordered by seat
  // deck: optional Deck, defaults to a fresh shuffled deck
  constructor (players, { deck = null, startingIndex = 0, handSize = HAND_SIZE, startTableSize = START_TABLE_SIZE } = {}) {
    if (!PLAYER_COUNTS.includes(players.length)) throw new Error(`A round needs ${PLAYER_COUNTS.join(' or ')} players`)

    this.players = players
    this.deck = deck ?? new Deck().shuffle()
    this.handSize = handSize
    this.table = []
    this.turnIndex = startingIndex
    this.lastCapturer = null
    this.log = []

    this._dealInitial(startTableSize)
  }

  get currentPlayer () {
    return this.players[this.turnIndex]
  }

  get isOver () {
    return this.deck.size === 0 && this.players.every(p => p.hand.length === 0)
  }

  // Rebuilds a round without dealing again. The players are the game's own seats.
  static restore (data, players, rng) {
    return Object.assign(Object.create(Round.prototype), {
      players,
      deck: Deck.restore(data.deck, rng),
      handSize: data.handSize,
      table: data.table.map(Card.restore),
      turnIndex: data.turnIndex,
      lastCapturer: data.lastCapturer,
      log: data.log
    })
  }

  _dealInitial (startTableSize) {
    this.table.push(...this.deck.draw(startTableSize))
    this._dealHands()
  }

  _dealHands () {
    // See docs/RULES.md#dealing
    if (!this.players.every(p => p.hand.length === 0)) return
    if (this.deck.size === 0) return
    for (const player of this.players) {
      player.hand.push(...this.deck.draw(Math.min(this.handSize, this.deck.size)))
    }
  }

  _assertTurn (playerId) {
    if (this.currentPlayer.id !== playerId) throw new Error(`Not ${playerId}'s turn`)
  }

  // See docs/RULES.md#turns-and-rounds
  _advanceTurn () {
    this.turnIndex = (this.turnIndex + 1) % this.players.length
    if (this.players.every(p => p.hand.length === 0)) this._dealHands()
  }

  snapshot () {
    return {
      handSize: this.handSize,
      turnIndex: this.turnIndex,
      lastCapturer: this.lastCapturer,
      table: this.table.map(card => card.toJSON()),
      deck: this.deck.snapshot(),
      log: this.log
    }
  }

  // Play a card from hand. tableCardIds is the set of table cards the player
  // wants to capture (empty = discard).
  play (playerId, cardId, tableCardIds = []) {
    this._assertTurn(playerId)

    const player = this.currentPlayer
    if (!player.hasCard(cardId)) throw new Error(`Card ${cardId} not in hand`)

    if (tableCardIds.length === 0) this._discard(player, cardId)
    else this._capture(player, cardId, tableCardIds)

    this._advanceTurn()
    return this
  }

  _discard (player, cardId) {
    const card = player.removeFromHand(cardId)
    this.table.push(card)
    this.log.push({ type: 'discard', playerId: player.id, card: card.id })
  }

  _capture (player, cardId, tableCardIds) {
    const tableCards = tableCardIds.map(id => {
      const card = this.table.find(c => c.id === id)
      if (!card) throw new Error(`Table card ${id} not found`)
      return card
    })

    if (new Set(tableCardIds).size !== tableCardIds.length) throw new Error('Duplicate table card ids')

    const playedCard = player.hand.find(c => c.id === cardId)
    if (!isValidCapture(playedCard, tableCards)) throw new Error(`Invalid capture: values must sum to ${TAKE_SUM}`)

    const tableBefore = [...this.table]
    player.removeFromHand(cardId)
    this.table = this.table.filter(c => !tableCardIds.includes(c.id))

    const captured = [playedCard, ...tableCards]
    player.captured.push(...captured)
    this.lastCapturer = player.id

    const escova = isEscova(tableBefore, tableCards)
    if (escova) player.escovas++

    this.log.push({ type: 'capture', playerId: player.id, captured: captured.map(c => c.id), escova })
  }

  // See docs/RULES.md#leftover-table-cards
  finish () {
    if (!this.isOver) throw new Error('Round is not over')
    if (this.table.length > 0 && this.lastCapturer) {
      const winner = this.players.find(p => p.id === this.lastCapturer)
      winner.captured.push(...this.table)
      this.table = []
    }
    return this
  }

  // See docs/DECISIONS.md#each-seat-gets-its-own-view
  viewFor (playerId) {
    return {
      table: this.table.map(c => c.toJSON()),
      deckSize: this.deck.size,
      currentPlayerId: this.currentPlayer.id,
      isOver: this.isOver,
      players: this.players.map(p => {
        const base = p.toPublicJSON()
        if (p.id === playerId) base.hand = p.hand.map(c => c.toJSON())
        return base
      })
    }
  }
}
