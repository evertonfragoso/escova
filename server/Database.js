import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

// Schema history. Each entry takes the database up one version, and the position in the list is
// the version number. Never edit an entry that has shipped: add a new one.
// See docs/DECISIONS.md#schema-changes-are-numbered-migrations
const MIGRATIONS = [
  `
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY,
    finished_at INTEGER NOT NULL,
    status TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    target_score INTEGER NOT NULL,
    winner TEXT,
    scores TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS game_players (
    game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    seat_id TEXT NOT NULL,
    account_id INTEGER REFERENCES accounts(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    team TEXT NOT NULL,
    points INTEGER NOT NULL,
    PRIMARY KEY (game_id, seat_id)
  );
  CREATE INDEX IF NOT EXISTS game_players_account ON game_players (account_id);
  `,
  `
  ALTER TABLE accounts ADD COLUMN preferences TEXT NOT NULL DEFAULT '{}';
  CREATE TABLE live_rooms (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  `
]

// One SQLite connection, shared by Accounts and RoomStore
export default class Database {
  #db

  constructor ({ file = ':memory:' } = {}) {
    if (file !== ':memory:') mkdirSync(path.dirname(path.resolve(file)), { recursive: true })
    this.#db = new DatabaseSync(file)
    this.#db.exec('PRAGMA foreign_keys = ON')
    this.#migrate()
  }

  get version () {
    return this.#db.prepare('PRAGMA user_version').get().user_version
  }

  prepare (sql) { return this.#db.prepare(sql) }

  tableNames () {
    return this.#db.prepare(`
      SELECT name FROM sqlite_master
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name`).all().map(row => row.name)
  }

  tableRows (name, limit = 50, offset = 0) {
    if (!this.tableNames().includes(name)) throw new Error('Unknown table')
    const quoted = `"${name.replaceAll('"', '""')}"`
    return this.#db.prepare(`SELECT * FROM ${quoted} LIMIT ? OFFSET ?`).all(limit, offset)
  }

  tableRowCount (name) {
    if (!this.tableNames().includes(name)) throw new Error('Unknown table')
    const quoted = `"${name.replaceAll('"', '""')}"`
    return Number(this.#db.prepare(`SELECT COUNT(*) AS count FROM ${quoted}`).get().count)
  }

  tableColumns (name) {
    if (!this.tableNames().includes(name)) throw new Error('Unknown table')
    const quoted = `"${name.replaceAll('"', '""')}"`
    return this.#db.prepare(`PRAGMA table_info(${quoted})`).all()
  }

  foreignKeys (name) {
    if (!this.tableNames().includes(name)) throw new Error('Unknown table')
    const quoted = `"${name.replaceAll('"', '""')}"`
    return this.#db.prepare(`PRAGMA foreign_key_list(${quoted})`).all()
  }

  rowByColumn (table, column, value) {
    if (!this.tableNames().includes(table)) throw new Error('Unknown table')
    if (!this.tableColumns(table).some(item => item.name === column)) throw new Error('Unknown column')
    const quotedTable = `"${table.replaceAll('"', '""')}"`
    const quotedColumn = `"${column.replaceAll('"', '""')}"`
    return this.#db.prepare(`SELECT * FROM ${quotedTable} WHERE ${quotedColumn} = ? LIMIT 1`).get(value)
  }

  transaction (fn) {
    this.#db.exec('BEGIN')
    try {
      fn()
      this.#db.exec('COMMIT')
    } catch (err) {
      this.#db.exec('ROLLBACK')
      throw err
    }
  }

  close () { this.#db.close() }

  #migrate () {
    MIGRATIONS.forEach((sql, i) => {
      if (i < this.version) return
      this.transaction(() => {
        this.#db.exec(sql)
        this.#db.exec(`PRAGMA user_version = ${i + 1}`)
      })
    })
  }
}
