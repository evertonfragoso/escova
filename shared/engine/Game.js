import Deck from './Deck.js'
import Player from './Player.js'
import Round from './Round.js'
import { scoreRound, attributeRound } from './scoring.js'
import { TARGET_SCORE, TEAMS, PLAYER_COUNTS } from '../constants.js'

export default class Game {
  // Two or four players, and the target score. See docs/RULES.md#players-and-teams and docs/RULES.md#winning-the-game
  constructor (players, { targetScore = TARGET_SCORE, rng = Math.random } = {}) {
    if (!PLAYER_COUNTS.includes(players.length)) throw new Error(`A game needs ${PLAYER_COUNTS.join(' or ')} players`)

    // See docs/RULES.md#players-and-teams
    players.forEach((p, i) => { p.team = TEAMS[i % 2] })

    this.players = players
    this.targetScore = targetScore
    this.rng = rng
    this.scores = Object.fromEntries(TEAMS.map(t => [t, 0]))
    this.history = []
    this.round = null
    this.winner = null
    this.forfeit = null // { seatId, team } of the seat that gave up. See docs/RULES.md#leaving-a-game
  }

  static restore (data, rng) {
    const players = data.players.map(Player.restore)
    const game = new Game(players, { targetScore: data.targetScore, rng })
    game.scores = data.scores
    game.history = data.history
    game.winner = data.winner
    game.forfeit = data.forfeit ?? null
    game.round = data.round ? Round.restore(data.round, players, rng) : null
    return game
  }

  get isOver () {
    return this.winner !== null
  }

  snapshot () {
    return {
      targetScore: this.targetScore,
      scores: this.scores,
      history: this.history,
      winner: this.winner,
      forfeit: this.forfeit,
      players: this.players.map(p => p.snapshot()),
      round: this.round?.snapshot() ?? null
    }
  }

  startRound () {
    if (this.isOver) throw new Error('Game is over')
    if (this.round && !this.round.isOver) throw new Error('Current round is still in progress')

    this.players.forEach(p => p.reset())
    // See docs/RULES.md#turns-and-rounds
    this.round = new Round(this.players, {
      deck: new Deck(null, this.rng).shuffle(),
      startingIndex: this.history.length % this.players.length
    })
    return this.round
  }

  play (playerId, cardId, tableCardIds = []) {
    if (this.isOver) throw new Error('Game is over')
    if (!this.round) throw new Error('No round in progress')
    this.round.play(playerId, cardId, tableCardIds)
    return this.round.isOver ? this.endRound() : null
  }

  // The team of the seat that gives up loses at once, so the other team wins.
  // See docs/RULES.md#leaving-a-game
  forfeitBy (playerId) {
    if (this.isOver) throw new Error('Game is over')
    const player = this.players.find(p => p.id === playerId)
    if (!player) throw new Error(`Unknown player ${playerId}`)
    this.winner = TEAMS.find(t => t !== player.team)
    this.forfeit = { seatId: player.id, team: player.team }
  }

  endRound () {
    this.round.finish()

    const results = Object.fromEntries(TEAMS.map(t => [t, { captured: [], escovas: 0 }]))
    for (const p of this.players) {
      results[p.team].captured.push(...p.captured)
      results[p.team].escovas += p.escovas
    }

    const { points, breakdown } = scoreRound(results)
    for (const t of TEAMS) this.scores[t] += points[t]

    this.winner = this._checkWinner()

    // See docs/RULES.md#player-points
    const credit = attributeRound(this.players, breakdown)
    const players = this.players.map(p => {
      const c = credit[p.id]
      const roundPoints = c.escovas + c.cards + c.diamonds + c.seteBelo + c.primeira
      const previous = this.history.reduce((n, round) => n + (round.players.find(x => x.id === p.id)?.points ?? 0), 0)
      return {
        id: p.id,
        name: p.name,
        team: p.team,
        ...c,
        cardsCaptured: p.captured.length,
        points: roundPoints,
        total: previous + roundPoints
      }
    })

    const summary = { points, breakdown, players, scores: { ...this.scores }, winner: this.winner }
    this.history.push(summary)
    return summary
  }

  // See docs/RULES.md#winning-the-game
  _checkWinner () {
    const [first, second] = TEAMS.map(t => this.scores[t]).sort((a, b) => b - a)
    const leaderTeam = TEAMS.find(t => this.scores[t] === first)
    if (first >= this.targetScore && first > second) return leaderTeam
    return null
  }
}
