import { io } from 'socket.io-client'
import { get, writable } from 'svelte/store'
import { EVENTS } from '../../../shared/events.js'
import { accountSession } from './accountSession.js'
import { deckStyle } from './deckStyle.js'
import { session } from './session.js'

export const account = writable(null) // { username } while signed in

// Server state and round summaries, as stores the components subscribe to
export const roomState = writable(null)
export const roundSummary = writable(null)

export const socket = io()

export const publicRooms = writable([])

export const notice = writable('')

socket.on(EVENTS.ROOMS_PUBLIC, list => publicRooms.set(list))

socket.on(EVENTS.ROOM_STATE, state => {
  roomState.set({ ...state, receivedAt: performance.now() })
  if (state.started) notice.set('')
})

// See docs/RULES.md#disconnects
socket.on(EVENTS.ROOM_ABANDONED, ({ names, reason }) => {
  roundSummary.set(null)
  notice.set(reason === 'vote'
    ? `Jogo encerrado por votação: ${names.join(', ')} estava desconectado.`
    : `Jogo encerrado: ${names.join(', ')} não voltou a tempo.`)
})

// See docs/DECISIONS.md#game-over-is-one-dialog-not-two
socket.on(EVENTS.ROUND_OVER, summary => {
  if (!summary.winner) roundSummary.set(summary)
})

socket.on('connect', resumeAll)

// Promise-based request: resolves with the server ack { ok, ... }
export function request (event, payload) {
  return new Promise(resolve => socket.emit(event, payload, resolve))
}

export function dismissRoundSummary () {
  roundSummary.set(null)
  request(EVENTS.ROUND_READY, {})
}

// See docs/RULES.md#after-the-game
export async function leaveRoom () {
  const res = await request(EVENTS.ROOM_LEAVE, {})
  if (res.ok) {
    session.clear()
    roomState.set(null)
    roundSummary.set(null)
    notice.set('')
  }
  return res
}

// See docs/RULES.md#disconnects
async function resume () {
  const saved = session.get()
  if (!saved) return
  const res = await request(EVENTS.ROOM_RECONNECT, { roomId: saved.roomId, token: saved.playerId })
  if (res.ok) return
  session.clear()
  notice.set('Sua partida anterior terminou enquanto você estava desconectado.')
}

// A signed-in socket gets its seat back from the account, anyone else from the saved seat token.
// See docs/RULES.md#accounts
async function resumeAll () {
  const rejoined = await resumeAccount()
  if (!rejoined) await resume()
}

async function resumeAccount () {
  const token = accountSession.get()
  if (!token) return false
  const res = await request(EVENTS.ACCOUNT_RESUME, { token })
  if (!res.ok) {
    accountSession.clear()
    account.set(null)
    return false
  }
  account.set({ username: res.username })
  applyPreferences(res.preferences)
  return Boolean(res.rejoined)
}

function signedIn (res) {
  accountSession.save(res.token)
  account.set({ username: res.username })
  applyPreferences(res.preferences)
  if (res.rejoined) session.clear() // the account found its own seat, so an old saved seat is stale
}

export async function register (username, password) {
  const res = await request(EVENTS.ACCOUNT_REGISTER, { username, password })
  if (res.ok) signedIn(res)
  return res
}

export async function login (username, password) {
  const res = await request(EVENTS.ACCOUNT_LOGIN, { username, password })
  if (res.ok) signedIn(res)
  return res
}

export async function logout () {
  const res = await request(EVENTS.ACCOUNT_LOGOUT, {})
  if (res.ok) {
    accountSession.clear()
    account.set(null)
  }
  return res
}

// The account's saved preferences win over this browser's. A new account inherits the browser's choice.
// See docs/DECISIONS.md#deck-style-is-a-client-preference
function applyPreferences ({ deckStyle: saved }) {
  if (saved) deckStyle.set(saved)
  else request(EVENTS.ACCOUNT_PREFERENCES, { deckStyle: deckStyle.current })
}

// Changing the card art: always kept in this browser, and in the account when signed in.
// See docs/DECISIONS.md#deck-style-is-a-client-preference
export function chooseDeck (style) {
  deckStyle.set(style)
  if (get(account)) request(EVENTS.ACCOUNT_PREFERENCES, { deckStyle: style })
}

export const fetchHistory = () => request(EVENTS.ACCOUNT_HISTORY, {})
