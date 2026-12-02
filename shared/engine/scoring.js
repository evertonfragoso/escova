import { SUITS, SUIT, PRIMEIRA_VALUE } from '../constants.js'

const mapTeams = (teams, fn) => Object.fromEntries(teams.map(t => [t, fn(t)]))

// Winning team, or null on a tie (ties award nothing)
function leader (totals) {
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1])
  if (sorted.length > 1 && sorted[0][1] === sorted[1][1]) return null
  return sorted[0][0]
}

function primeiraTotal (cards) {
  return SUITS.reduce((sum, suit) => {
    const best = cards
      .filter(c => c.suit === suit)
      .reduce((max, c) => Math.max(max, PRIMEIRA_VALUE[c.rank]), 0)
    return sum + best
  }, 0)
}

// results: { [team]: { captured: Card[], escovas: number } }
// Returns { points: { [team]: n }, breakdown: {...} }
export function scoreRound (results) {
  const teams = Object.keys(results)
  const points = mapTeams(teams, () => 0)
  const breakdown = {}

  const award = (category, winner) => {
    breakdown[category] = winner
    if (winner) points[winner] += 1
  }

  award('cards', leader(mapTeams(teams, t => results[t].captured.length)))

  award('diamonds', leader(mapTeams(teams, t =>
    results[t].captured.filter(c => c.suit === SUIT.DIAMONDS).length
  )))

  award('seteBelo', teams.find(t => results[t].captured.some(c => c.isSeteBelo())) ?? null)

  award('primeira', leader(mapTeams(teams, t => primeiraTotal(results[t].captured))))

  // Escovas are always points, not a contest
  for (const t of teams) points[t] += results[t].escovas
  breakdown.escovas = mapTeams(teams, t => results[t].escovas)

  return { points, breakdown }
}

// Credits each team point to one player, so the players of a team add up to the team total.
// Escovas go to the player who scored them. Each team category goes to the member who earned it:
// most cards, most diamonds, the best seven (primeira), and the 7 of diamonds holder.
// Ties go to the first player in seat order.
export function attributeRound (players, breakdown) {
  const credit = Object.fromEntries(players.map(p => [p.id, {
    cards: 0, diamonds: 0, seteBelo: 0, primeira: 0, escovas: p.escovas
  }]))

  const best = (team, valueOf) => players
    .filter(p => p.team === team)
    .reduce((top, p) => (valueOf(p) > valueOf(top) ? p : top))

  if (breakdown.cards) {
    credit[best(breakdown.cards, p => p.captured.length).id].cards = 1
  }
  if (breakdown.diamonds) {
    credit[best(breakdown.diamonds, p => p.captured.filter(c => c.suit === SUIT.DIAMONDS).length).id].diamonds = 1
  }
  if (breakdown.seteBelo) {
    const holder = players.find(p => p.captured.some(c => c.isSeteBelo()))
    credit[holder.id].seteBelo = 1
  }
  if (breakdown.primeira) {
    const topSeven = p => Math.max(0, ...p.captured.map(c => PRIMEIRA_VALUE[c.rank]))
    credit[best(breakdown.primeira, topSeven).id].primeira = 1
  }

  return credit
}
