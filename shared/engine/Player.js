import Card from './Card.js'

export default class Player {
  constructor (id, name, team = null, { isBot = false, difficulty = null } = {}) {
    if (!id) throw new Error('Player id is required')
    this.id = id
    this.name = name
    this.team = team
    this.isBot = isBot
    this.difficulty = isBot ? difficulty : null
    this.hand = []
    this.captured = []
    this.escovas = 0
  }

  static restore (data) {
    const player = new Player(data.id, data.name, data.team, {
      isBot: data.isBot ?? false,
      difficulty: data.difficulty ?? null
    })
    player.hand = data.hand.map(Card.restore)
    player.captured = data.captured.map(Card.restore)
    player.escovas = data.escovas
    return player
  }

  snapshot () {
    return {
      id: this.id,
      name: this.name,
      team: this.team,
      isBot: this.isBot,
      difficulty: this.difficulty,
      hand: this.hand.map(card => card.toJSON()),
      captured: this.captured.map(card => card.toJSON()),
      escovas: this.escovas
    }
  }

  // Clears round state; team, id and name persist across rounds
  reset () {
    this.hand = []
    this.captured = []
    this.escovas = 0
  }

  hasCard (cardId) {
    return this.hand.some(c => c.id === cardId)
  }

  removeFromHand (cardId) {
    const index = this.hand.findIndex(c => c.id === cardId)
    if (index === -1) throw new Error(`Card ${cardId} not in hand of ${this.id}`)
    return this.hand.splice(index, 1)[0]
  }

  toPublicJSON () {
    // Public view. See docs/DECISIONS.md#each-seat-gets-its-own-view
    return {
      id: this.id,
      name: this.name,
      team: this.team,
      isBot: this.isBot,
      difficulty: this.difficulty,
      handSize: this.hand.length,
      capturedCount: this.captured.length,
      // See docs/RULES.md#visibility
      captured: this.captured.map(c => c.toJSON()),
      escovas: this.escovas,
      // See docs/RULES.md#round-scoring
      hasSeteBelo: this.captured.some(c => c.isSeteBelo())
    }
  }
}
