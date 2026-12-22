import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import Database from './Database.js'

const scryptAsync = promisify(scrypt)
const DAY_MS = 24 * 60 * 60 * 1000
const MAX_FAILURES = 5
const LOCKOUT_MS = 10 * 60 * 1000
const HISTORY_LIMIT = 50

// Accounts, sessions and game history. See docs/DECISIONS.md#accounts-are-optional-and-live-in-sqlite
export default class Accounts {
  #db
  #now
  #sessionTtlMs
  #failures = new Map() // "username|source" -> { count, last }. See docs/DECISIONS.md#login-lockout-is-per-username-and-client-address

  constructor ({ db = new Database(), now = Date.now, sessionTtlMs = 90 * DAY_MS } = {}) {
    this.#db = db
    this.#now = now
    this.#sessionTtlMs = sessionTtlMs
  }

  async register (username, password) {
    const hash = await Accounts.#hash(password)
    try {
      const { lastInsertRowid } = this.#db
        .prepare('INSERT INTO accounts (username, password_hash, created_at) VALUES (?, ?, ?)')
        .run(username, hash, this.#now())
      return this.#openSession({ id: Number(lastInsertRowid), username })
    } catch (err) {
      if (/UNIQUE/.test(err.message)) throw new Error('Username already taken')
      throw err
    }
  }

  async login (username, password, source = '') {
    const key = Accounts.#failureKey(username, source)
    this.#assertNotLocked(key)
    const row = this.#db.prepare('SELECT id, username, password_hash FROM accounts WHERE username = ?').get(username)
    if (!row || !(await Accounts.#verify(password, row.password_hash))) {
      this.#noteFailure(key)
      throw new Error('Invalid username or password')
    }
    this.#failures.delete(key)
    return this.#openSession({ id: row.id, username: row.username })
  }

  // The account behind a session token, or an error when it is unknown or expired
  resume (token) {
    const row = this.#db.prepare(`
      SELECT a.id, a.username, s.created_at AS createdAt
      FROM sessions s JOIN accounts a ON a.id = s.account_id
      WHERE s.token_hash = ?`).get(Accounts.#digest(token))
    if (!row) throw new Error('Session expired')
    if (this.#now() - row.createdAt > this.#sessionTtlMs) {
      this.logout(token)
      throw new Error('Session expired')
    }
    return { id: row.id, username: row.username }
  }

  logout (token) {
    this.#db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(Accounts.#digest(token))
  }

  isTaken (username) {
    return Boolean(this.#db.prepare('SELECT 1 FROM accounts WHERE username = ?').get(username))
  }

  // See Room#gameRecord. Guests are stored too, with no account.
  recordGame ({ status, capacity, targetScore, winner, scores, players }) {
    this.#db.transaction(() => {
      const { lastInsertRowid } = this.#db
        .prepare('INSERT INTO games (finished_at, status, capacity, target_score, winner, scores) VALUES (?, ?, ?, ?, ?, ?)')
        .run(this.#now(), status, capacity, targetScore, winner, JSON.stringify(scores))
      const insert = this.#db.prepare(
        'INSERT INTO game_players (game_id, seat_id, account_id, name, team, points) VALUES (?, ?, ?, ?, ?, ?)'
      )
      for (const p of players) insert.run(lastInsertRowid, p.seatId, p.accountId, p.name, p.team, p.points)
    })
  }

  preferencesOf (accountId) {
    const row = this.#db.prepare('SELECT preferences FROM accounts WHERE id = ?').get(accountId)
    return row ? JSON.parse(row.preferences) : {}
  }

  // Merges a validated patch into the saved preferences and returns the result
  updatePreferences (accountId, patch) {
    const merged = { ...this.preferencesOf(accountId), ...patch }
    this.#db.prepare('UPDATE accounts SET preferences = ? WHERE id = ?').run(JSON.stringify(merged), accountId)
    return merged
  }

  historyFor (accountId, limit = HISTORY_LIMIT) {
    const stats = this.#db.prepare(`
      SELECT COUNT(*) AS played,
        COALESCE(SUM(g.status IN ('finished', 'forfeited') AND g.winner = gp.team), 0) AS won,
        COALESCE(SUM(g.status IN ('finished', 'forfeited') AND g.winner <> gp.team), 0) AS lost,
        COALESCE(SUM(g.status = 'abandoned'), 0) AS abandoned
      FROM game_players gp JOIN games g ON g.id = gp.game_id
      WHERE gp.account_id = ?`).get(accountId)

    const games = this.#db.prepare(`
      SELECT g.id, g.finished_at AS finishedAt, g.status, g.capacity, g.target_score AS targetScore,
        g.winner, g.scores, gp.team, gp.points,
        (SELECT group_concat(o.name, ', ') FROM game_players o
          WHERE o.game_id = g.id AND o.team = gp.team AND o.seat_id <> gp.seat_id) AS partners,
        (SELECT group_concat(o.name, ', ') FROM game_players o
          WHERE o.game_id = g.id AND o.team <> gp.team) AS opponents
      FROM game_players gp JOIN games g ON g.id = gp.game_id
      WHERE gp.account_id = ?
      ORDER BY g.finished_at DESC, g.id DESC
      LIMIT ?`).all(accountId, limit)

    return {
      stats: { ...stats },
      games: games.map(g => ({
        ...g,
        scores: JSON.parse(g.scores),
        forfeit: g.status === 'forfeited',
        result: g.status === 'abandoned' ? 'abandoned' : (g.winner === g.team ? 'won' : 'lost')
      }))
    }
  }

  #openSession (account) {
    const token = randomBytes(32).toString('base64url')
    this.#db
      .prepare('INSERT INTO sessions (token_hash, account_id, created_at) VALUES (?, ?, ?)')
      .run(Accounts.#digest(token), account.id, this.#now())
    return { account, token }
  }

  #assertNotLocked (key) {
    const entry = this.#failures.get(key)
    if (entry && entry.count >= MAX_FAILURES && this.#now() - entry.last < LOCKOUT_MS) {
      throw new Error('Too many attempts, try again later')
    }
  }

  // Drops expired entries first, so the map only holds recent failures
  #noteFailure (key) {
    const now = this.#now()
    for (const [k, entry] of this.#failures) {
      if (now - entry.last >= LOCKOUT_MS) this.#failures.delete(k)
    }
    const entry = this.#failures.get(key)
    this.#failures.set(key, { count: entry ? entry.count + 1 : 1, last: now })
  }

  static #failureKey (username, source) {
    return `${username.toLowerCase()}|${source}`
  }

  static #digest (token) {
    return createHash('sha256').update(token).digest('hex')
  }

  // See docs/DECISIONS.md#passwords-use-scrypt-sessions-are-hashed-tokens
  static async #hash (password) {
    const salt = randomBytes(16)
    const key = await scryptAsync(password, salt, 64)
    return `${salt.toString('hex')}:${key.toString('hex')}`
  }

  static async #verify (password, stored) {
    const [salt, key] = stored.split(':').map(hex => Buffer.from(hex, 'hex'))
    const candidate = await scryptAsync(password, salt, key.length)
    return timingSafeEqual(candidate, key)
  }
}
