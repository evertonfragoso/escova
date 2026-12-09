import { io } from 'socket.io-client'
import { writable } from 'svelte/store'
import { EVENTS } from '../../../shared/events.js'
import { session } from './session.js'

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
socket.on(EVENTS.ROOM_ABANDONED, ({ names }) => {
  roundSummary.set(null)
  notice.set(`Jogo encerrado: ${names.join(', ')} não voltou a tempo.`)
})

// See docs/DECISIONS.md#game-over-is-one-dialog-not-two
socket.on(EVENTS.ROUND_OVER, summary => {
  if (!summary.winner) roundSummary.set(summary)
})

socket.on('connect', resume)

// Promise-based request: resolves with the server ack { ok, ... }
export function request (event, payload) {
  return new Promise(resolve => socket.emit(event, payload, resolve))
}

export function dismissRoundSummary () {
  roundSummary.set(null)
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
