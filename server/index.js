import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { Server } from 'socket.io'
import RoomManager from './RoomManager.js'
import { config } from './config.js'
import {
  EVENTS,
  createRoomSchema,
  joinRoomSchema,
  playSchema,
  pauseSchema,
  readySchema,
  reconnectSchema,
  rematchSchema,
  swapSchema,
  swapReplySchema,
  teamSchema
} from '../shared/protocol.js'

const LOBBY = 'lobby:public'

// Validates the payload, then calls fn. Always answers the ack. See docs/DECISIONS.md#payloads-are-validated
function handler (schema, fn) {
  return (payload, ack) => {
    try {
      const data = schema ? schema.parse(payload) : payload
      const result = fn(data) ?? {}
      ack?.({ ok: true, ...result })
    } catch (err) {
      const error = err.name === 'ZodError' ? 'Invalid payload' : err.message
      ack?.({ ok: false, error })
    }
  }
}

export function createServer ({ rooms = new RoomManager() } = {}) {
  const app = express()
  // Serves the Svelte build. Run `npm run build` first (npm start does it for you).
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist')
  app.use(express.static(dist))
  const server = http.createServer(app)
  const io = new Server(server)
  rooms.onChange = () => io.to(LOBBY).emit(EVENTS.ROOMS_PUBLIC, rooms.listPublic())
  rooms.onStallChange = room => broadcastState(room)
  rooms.onAbandon = (room, dropped) => {
    broadcastState(room)
    io.to(room.id).emit(EVENTS.ROOM_ABANDONED, dropped)
  }

  // See docs/DECISIONS.md#each-seat-gets-its-own-view
  function broadcastState (room) {
    for (const player of room.players) {
      const socketId = room.socketIdOf(player.id)
      if (socketId) io.to(socketId).emit(EVENTS.ROOM_STATE, room.stateFor(player.id, rooms.stallFor(room)))
    }
  }

  // The socket's current seat in its room, or an error if it has none.
  // A reconnect can replace a seat's socket while the old socket is still alive.
  function session (socket) {
    if (!socket.data.roomId) throw new Error('Not in a room')
    const room = rooms.get(socket.data.roomId)
    const seatId = socket.data.seatId
    if (!seatId || room.socketIdOf(seatId) !== socket.id) {
      throw new Error('This connection is no longer active')
    }
    return { room, seatId }
  }

  function bindSocket (socket, room, seatId) {
    socket.leave(LOBBY)
    socket.data.roomId = room.id
    socket.data.seatId = seatId
    socket.join(room.id)
    rooms.refresh(room)
    broadcastState(room)
  }

  io.on('connection', socket => {
    socket.join(LOBBY)
    socket.emit(EVENTS.ROOMS_PUBLIC, rooms.listPublic())

    socket.on(EVENTS.ROOM_CREATE, handler(createRoomSchema, ({ capacity, targetScore, visibility }) => {
      const room = rooms.create(capacity, { targetScore, visibility })
      return { roomId: room.id }
    }))

    socket.on(EVENTS.ROOM_JOIN, handler(joinRoomSchema, ({ roomId, name }) => {
      if (socket.data.roomId) throw new Error('Already in a room')
      const room = rooms.get(roomId)
      const { seatId, token } = room.join(name, socket.id)
      bindSocket(socket, room, seatId)
      return { playerId: token, seatId, started: room.started }
    }))

    socket.on(EVENTS.ROOM_TEAM, handler(teamSchema, ({ team }) => {
      const { room, seatId } = session(socket)
      room.chooseTeam(seatId, team)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_READY, handler(readySchema, ({ ready }) => {
      const { room, seatId } = session(socket)
      room.setReady(seatId, ready)
      rooms.refresh(room) // the last ready starts the game, which takes the room off the public list
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_SWAP, handler(swapSchema, ({ seatId: withSeatId }) => {
      const { room, seatId } = session(socket)
      room.requestSwap(seatId, withSeatId)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_SWAP_REPLY, handler(swapReplySchema, ({ seatId: fromSeatId, accept }) => {
      const { room, seatId } = session(socket)
      room.respondToSwap(seatId, fromSeatId, accept)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_SWAP_CANCEL, handler(null, () => {
      const { room, seatId } = session(socket)
      room.cancelSwap(seatId)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_RECONNECT, handler(reconnectSchema, ({ roomId, token }) => {
      if (socket.data.roomId) throw new Error('Already in a room')
      const room = rooms.get(roomId)
      const seatId = room.reconnect(token, socket.id)
      bindSocket(socket, room, seatId)
      return { seatId, started: room.started }
    }))

    socket.on(EVENTS.ROOM_REMATCH, handler(rematchSchema, ({ swapPartners }) => {
      const { room, seatId } = session(socket)
      room.requestRematch(seatId, swapPartners)
      rooms.watch(room)
      broadcastState(room)
      return { started: room.started }
    }))

    socket.on(EVENTS.ROOM_LEAVE, handler(null, () => {
      const { room, seatId } = session(socket)
      room.leave(seatId)
      socket.leave(room.id)
      socket.data.roomId = null
      socket.data.seatId = null
      socket.join(LOBBY)
      rooms.refresh(room)
      broadcastState(room)
      return {}
    }))

    socket.on(EVENTS.GAME_PLAY, handler(playSchema, ({ cardId, tableCardIds }) => {
      const { room, seatId } = session(socket)
      const summary = room.play(seatId, cardId, tableCardIds)
      rooms.watch(room)
      broadcastState(room)
      if (summary) io.to(room.id).emit(EVENTS.ROUND_OVER, summary)
      return {}
    }))

    socket.on(EVENTS.GAME_PAUSE, handler(pauseSchema, ({ paused }) => {
      const { room, seatId } = session(socket)
      rooms.setStallPaused(room, seatId, paused)
      broadcastState(room)
      return {}
    }))

    socket.on('disconnect', () => {
      if (!socket.data.roomId) return
      const room = rooms.rooms.get(socket.data.roomId)
      if (!room) return
      const seatId = room.detach(socket.id)
      if (!seatId) return // stale socket. See docs/DECISIONS.md#one-socket-per-seat

      // See docs/RULES.md#disconnects
      if (!room.started) room.removePlayer(seatId)
      rooms.refresh(room)
      broadcastState(room)
    })
  })

  return { app, server, io, rooms }
}

// Start only when run directly, not when imported by tests
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { server } = createServer()
  server.listen(config.port, () => console.log(`listening on :${config.port}`))
}
