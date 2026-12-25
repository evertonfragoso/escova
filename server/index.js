import http from 'node:http'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { Server } from 'socket.io'
import Accounts from './Accounts.js'
import Database from './Database.js'
import RoomManager from './RoomManager.js'
import RoomStore from './RoomStore.js'
import { config } from './config.js'
import {
  EVENTS,
  abandonVoteSchema,
  botAddSchema,
  botRemoveSchema,
  createRoomSchema,
  credentialsSchema,
  joinRoomSchema,
  playSchema,
  loginSchema,
  pauseSchema,
  preferencesSchema,
  readySchema,
  reconnectSchema,
  rematchSchema,
  resumeAccountSchema,
  swapSchema,
  swapReplySchema,
  teamSchema,
  visibilitySchema
} from '../shared/protocol.js'

// See docs/DECISIONS.md#public-rooms-are-pushed-through-a-lobby-channel
const LOBBY = 'lobby:public'

// Validates the payload, then calls fn. Always answers the ack. See docs/DECISIONS.md#payloads-are-validated
function handler (schema, fn) {
  return async (payload, ack) => {
    try {
      const data = schema ? schema.parse(payload) : payload
      const result = (await fn(data)) ?? {}
      ack?.({ ok: true, ...result })
    } catch (err) {
      const error = err.name === 'ZodError' ? 'Invalid payload' : err.message
      ack?.({ ok: false, error })
    }
  }
}

export function createServer ({
  rooms = new RoomManager(),
  accounts = new Accounts(),
  db,
  dbViewerToken,
  botDelayMs = config.botDelayMs
} = {}) {
  const app = express()

  if (db && dbViewerToken) {
    app.get('/_db', (req, res) => {
      const header = req.get('authorization') || ''
      const match = /^Basic ([A-Za-z0-9+/=]+)$/.exec(header)
      let password = ''
      if (match) {
        try { password = Buffer.from(match[1], 'base64').toString('utf8').split(':').slice(1).join(':') } catch {}
      }
      const supplied = Buffer.from(password)
      const expected = Buffer.from(dbViewerToken)
      if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
        res.set('WWW-Authenticate', 'Basic realm="Escova database", charset="UTF-8"')
        return res.status(401).set('Cache-Control', 'no-store').send('Authentication required')
      }

      const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
      const selected = typeof req.query.table === 'string' ? req.query.table : ''
      const tables = db.tableNames()
      const pageSize = 50
      const requestedPage = Number.parseInt(String(req.query.page ?? '1'), 10)
      const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
      const tableLinks = tables.map(name => `<a href="/_db?table=${encodeURIComponent(name)}">${escape(name)}</a>`).join(' · ')
      const columns = tables.includes(selected) ? db.tableColumns(selected).map(column => column.name) : []
      const isFiltered = req.query.column !== undefined
      const totalRows = tables.includes(selected) && !isFiltered ? db.tableRowCount(selected) : 0
      const totalPages = Math.max(1, Math.ceil(totalRows / pageSize))
      const currentPage = Math.min(page, totalPages)
      const rows = !tables.includes(selected)
        ? []
        : (isFiltered
            ? [db.rowByColumn(selected, String(req.query.column), String(req.query.value ?? ''))].filter(Boolean)
            : db.tableRows(selected, pageSize, (currentPage - 1) * pageSize))
      const foreignKeys = tables.includes(selected) ? db.foreignKeys(selected) : []
      const jsonText = value => {
        let parsed = value
        if (typeof value === 'string') {
          try { parsed = JSON.parse(value) } catch {}
        }
        return JSON.stringify(parsed, (_, item) => typeof item === 'bigint' ? item.toString() : item, 2) ?? ''
      }
      const formatCell = (row, column) => {
        const value = row[column]
        const foreignKey = foreignKeys.find(key => key.from === column && value !== null)
        const contents = escape(jsonText(value))
        if (!foreignKey) return `<pre>${contents}</pre>`
        const href = `/_db?table=${encodeURIComponent(foreignKey.table)}&column=${encodeURIComponent(foreignKey.to)}&value=${encodeURIComponent(String(value))}`
        return `<a class="foreign-key" href="${href}" title="Open ${escape(foreignKey.table)} row">${contents} ↗</a>`
      }
      const pageUrl = target => `/_db?table=${encodeURIComponent(selected)}&page=${target}`
      const pagination = !isFiltered && tables.includes(selected)
        ? `<nav class="pagination"><span>Page ${currentPage} of ${totalPages} · ${totalRows} rows</span>${currentPage > 1 ? `<a href="${pageUrl(currentPage - 1)}">← Previous</a>` : '<span></span>'}${currentPage < totalPages ? `<a href="${pageUrl(currentPage + 1)}">Next →</a>` : '<span></span>'}</nav>`
        : ''
      const table = tables.includes(selected)
        ? `<h2>${escape(selected)}</h2>${isFiltered ? `<p>${rows.length} matching row</p>` : pagination}<div class="table-wrap"><table><thead><tr>${columns.map(c => `<th>${escape(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr class="${isFiltered ? 'highlight' : ''}">${columns.map(c => `<td>${formatCell(row, c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${isFiltered ? '' : pagination}`
        : '<p>Select a table to inspect its contents.</p>'
      res.set('Cache-Control', 'no-store').type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Escova database</title><style>body{font:15px system-ui;margin:2rem;color:#202820}a{color:#176b43}table{border-collapse:collapse;margin-top:1rem;table-layout:fixed}th,td{border:1px solid #bbb;padding:.5rem;text-align:left;vertical-align:top;max-width:30rem;min-width:8rem}td pre,.foreign-key{display:block;box-sizing:border-box;max-width:100%;max-height:18rem;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;margin:0;font:inherit}.table-wrap{max-width:calc(100vw - 4rem);overflow:auto}.highlight{background:#fff0a8;outline:2px solid #c38a00}.pagination{display:flex;align-items:center;gap:1rem;margin:1rem 0}.pagination span:first-child{margin-right:auto}</style><h1>Escova database</h1><nav>${tableLinks}</nav>${table}`)
    })
  }

  // Serves the Svelte build. Run `npm run build` first (npm start does it for you).
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist')
  app.use(express.static(dist))
  const server = http.createServer(app)
  const io = new Server(server)
  const botTimers = new Map()

  function cancelBotTurn (roomId) {
    const timer = botTimers.get(roomId)
    if (!timer) return
    clearTimeout(timer)
    botTimers.delete(roomId)
  }

  function canBotPlay (room) {
    return (
      rooms.rooms.has(room.id) &&
      room.started &&
      !room.game.isOver &&
      !room.roundReady &&
      room.abandonPoll?.status !== 'pending' &&
      room.seatOnTurn?.isBot
    )
  }

  rooms.onChange = () => io.to(LOBBY).emit(EVENTS.ROOMS_PUBLIC, rooms.listPublic())
  rooms.onStallChange = room => broadcastState(room)
  rooms.onAbandon = (room, dropped, record) => {
    cancelBotTurn(room.id)
    recordGame(record)
    broadcastState(room)
    io.to(room.id).emit(EVENTS.ROOM_ABANDONED, dropped)
  }

  function playBotTurns (room) {
    if (!canBotPlay(room)) {
      cancelBotTurn(room.id)
      return
    }

    if (botTimers.has(room.id)) return

    const timer = setTimeout(() => {
      botTimers.delete(room.id)
      if (!canBotPlay(room)) return

      try {
        const bot = room.seatOnTurn
        const move = bot.chooseMove(room.game.round.table)
        const summary = room.play(bot.id, move.cardId, move.tableCardIds)

        if (summary && room.game.isOver) recordGame(room.gameRecord('finished'))
        rooms.watch(room)
        broadcastState(room)
        if (summary) io.to(room.id).emit(EVENTS.ROUND_OVER, summary)
      } catch (err) {
        console.error('Bot turn failed:', err)
        return
      }

      playBotTurns(room)
    }, botDelayMs)

    botTimers.set(room.id, timer)
  }

  rooms.restore()

  for (const room of rooms.rooms.values()) playBotTurns(room)

  // A database problem must never stop a game
  function recordGame (record) {
    try {
      accounts.recordGame(record)
    } catch (err) {
      console.error('Could not record game:', err.message)
    }
  }

  // Ties the socket to an account, and puts it back in the seat that account still holds.
  // See docs/RULES.md#accounts
  function signIn (socket, { account, token }) {
    assertOutsideRoom(socket)
    socket.data.account = account
    socket.data.token = token
    const seat = rooms.seatOf(account.id)
    if (seat) {
      seat.room.reattach(seat.seatId, socket.id)
      bindSocket(socket, seat.room, seat.seatId)
    }
    return {
      username: account.username,
      token,
      preferences: accounts.preferencesOf(account.id),
      rejoined: seat ? { roomId: seat.room.id } : null
    }
  }

  function assertOutsideRoom (socket) {
    if (socket.data.roomId) throw new Error('Leave the room first')
  }

  // See docs/DECISIONS.md#each-seat-gets-its-own-view
  function broadcastState (room) {
    for (const player of room.players) {
      const socketId = room.socketIdOf(player.id)
      if (socketId) io.to(socketId).emit(EVENTS.ROOM_STATE, room.stateFor(player.id, rooms.stallFor(room)))
    }
  }

  // The socket's current seat in its room, or an error if it has none.
  // A reconnect can replace a seat's socket while the old socket is still alive. See docs/DECISIONS.md#one-socket-per-seat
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
    playBotTurns(room)
  }

  io.on('connection', socket => {
    socket.join(LOBBY)
    socket.emit(EVENTS.ROOMS_PUBLIC, rooms.listPublic())

    socket.on(EVENTS.ROOM_CREATE, handler(createRoomSchema, ({ capacity, targetScore, visibility }) => {
      const room = rooms.create(capacity, { targetScore, visibility })
      return { roomId: room.id }
    }))

    socket.on(EVENTS.ROOM_BOT_ADD, handler(botAddSchema, ({ team, difficulty }) => {
      const { room, seatId } = session(socket)
      room.addBot(seatId, team, difficulty)
      rooms.refresh(room)
      broadcastState(room)
      playBotTurns(room)
    }))

    socket.on(EVENTS.ROOM_BOT_REMOVE, handler(botRemoveSchema, ({ seatId: botSeatId }) => {
      const { room, seatId } = session(socket)
      room.removeBot(seatId, botSeatId)
      rooms.refresh(room)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_JOIN, handler(joinRoomSchema, ({ roomId, name }) => {
      if (socket.data.roomId) throw new Error('Already in a room')
      const account = socket.data.account ?? null
      if (account && rooms.seatOf(account.id)) throw new Error('Account already has a seat in another room')
      if (!account && accounts.isTaken(name)) throw new Error('That name belongs to an account')

      const room = rooms.get(roomId)
      const { seatId, token } = room.join(account?.username ?? name, socket.id, account?.id ?? null)
      bindSocket(socket, room, seatId)
      return { playerId: token, seatId, started: room.started }
    }))

    socket.on(EVENTS.ROOM_TEAM, handler(teamSchema, ({ team }) => {
      const { room, seatId } = session(socket)
      room.chooseTeam(seatId, team)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_VISIBILITY, handler(visibilitySchema, ({ visibility }) => {
      const { room, seatId } = session(socket)
      room.setVisibility(seatId, visibility)
      rooms.refresh(room)
      broadcastState(room)
    }))

    socket.on(EVENTS.ROOM_READY, handler(readySchema, ({ ready }) => {
      const { room, seatId } = session(socket)
      room.setReady(seatId, ready)
      rooms.refresh(room) // the last ready starts the game, which takes the room off the public list
      broadcastState(room)
      playBotTurns(room)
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
      playBotTurns(room)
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
      if (summary && room.game.isOver) recordGame(room.gameRecord('finished'))
      rooms.watch(room)
      broadcastState(room)
      if (summary) io.to(room.id).emit(EVENTS.ROUND_OVER, summary)
      playBotTurns(room)
      return {}
    }))

    socket.on(EVENTS.ROUND_READY, handler(null, () => {
      const { room, seatId } = session(socket)
      room.setRoundReady(seatId)
      rooms.watch(room)
      broadcastState(room)
      playBotTurns(room)
      return {}
    }))

    // See docs/RULES.md#leaving-a-game
    socket.on(EVENTS.GAME_FORFEIT, handler(null, () => {
      const { room, seatId } = session(socket)
      room.forfeit(seatId)
      recordGame(room.gameRecord('forfeited'))
      rooms.watch(room)
      broadcastState(room)
    }))

    socket.on(EVENTS.GAME_ABANDON_PROPOSE, handler(null, () => {
      const { room, seatId } = session(socket)
      rooms.proposeAbandon(room, seatId)
      broadcastState(room)
      playBotTurns(room)
    }))

    socket.on(EVENTS.GAME_ABANDON_VOTE, handler(abandonVoteSchema, ({ agree }) => {
      const { room, seatId } = session(socket)
      rooms.voteAbandon(room, seatId, agree)
      broadcastState(room)
      playBotTurns(room)
    }))

    socket.on(EVENTS.GAME_ABANDON_CANCEL, handler(null, () => {
      const { room, seatId } = session(socket)
      room.cancelAbandonPoll(seatId)
      broadcastState(room)
      playBotTurns(room)
    }))

    socket.on(EVENTS.GAME_PAUSE, handler(pauseSchema, ({ paused }) => {
      const { room, seatId } = session(socket)
      rooms.setStallPaused(room, seatId, paused)
      broadcastState(room)
      return {}
    }))

    socket.on(EVENTS.ACCOUNT_REGISTER, handler(credentialsSchema, async ({ username, password }) => {
      assertOutsideRoom(socket)
      return signIn(socket, await accounts.register(username, password))
    }))

    socket.on(EVENTS.ACCOUNT_LOGIN, handler(loginSchema, async ({ username, password }) => {
      assertOutsideRoom(socket)
      return signIn(socket, await accounts.login(username, password, socket.handshake.address))
    }))

    socket.on(EVENTS.ACCOUNT_RESUME, handler(resumeAccountSchema, ({ token }) => {
      return signIn(socket, { account: accounts.resume(token), token })
    }))

    socket.on(EVENTS.ACCOUNT_LOGOUT, handler(null, () => {
      assertOutsideRoom(socket)
      if (socket.data.token) accounts.logout(socket.data.token)
      socket.data.account = null
      socket.data.token = null
    }))

    socket.on(EVENTS.ACCOUNT_HISTORY, handler(null, () => {
      if (!socket.data.account) throw new Error('Not signed in')
      return accounts.historyFor(socket.data.account.id)
    }))

    socket.on(EVENTS.ACCOUNT_PREFERENCES, handler(preferencesSchema, patch => {
      if (!socket.data.account) throw new Error('Not signed in')
      return { preferences: accounts.updatePreferences(socket.data.account.id, patch) }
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

  server.on('close', () => {
    for (const timer of botTimers.values()) clearTimeout(timer)
    botTimers.clear()
  })

  return { app, server, io, rooms }
}

// Start only when run directly, not when imported by tests
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = new Database({ file: config.dbFile })
  const dbViewerToken = randomBytes(32).toString('base64url')
  const { server } = createServer({
    db,
    dbViewerToken,
    accounts: new Accounts({ db }),
    rooms: new RoomManager({ store: new RoomStore({ db }) })
  })
  server.listen(config.port, () => {
    console.log(`listening on :${config.port}`)
    console.log(`Database viewer: http://localhost:${config.port}/_db (password: ${dbViewerToken})`)
  })
}
