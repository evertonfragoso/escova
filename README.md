# Escova

Escopa (escova) card game for 2 or 4 players, in the browser.

## Run it

Requires Node.js 22 or newer.

```bash
npm install
npm start          # builds the client, then serves the game on http://localhost:3000
```

To change the port, the empty-room grace period or the disconnect timeouts, set environment variables:

```bash
DB_FILE=/var/lib/escova/escova.db PORT=8080 ROOM_GRACE_MS=60000 TURN_TIMEOUT_MS=120000 TURN_PAUSE_MAX_MS=300000 UNJOINED_ROOM_MS=60000 npm start
```

**Note:** The `DB_FILE` file holds accounts, history and running games.

### Development

```bash
npm run dev        # game server on :3000 and Vite dev client on http://localhost:5173
```

### Tests

```bash
npm test                                         # unit, server and static tests
CHROME_PATH=/path/to/chromium npm run test:e2e   # real-browser test (opt-in)
```

## Documentation

- [docs/PROJECT.md](docs/PROJECT.md): what the project is, its status, and how to continue.
- [docs/RULES.md](docs/RULES.md): the rules of the game, as implemented.
- [docs/DECISIONS.md](docs/DECISIONS.md): why the code is shaped the way it is.

## Layout

- `shared/`: game rules, constants and socket event names. Used by the server and the browser.
- `server/`: rooms, socket server and settings (`server/config.js`).
- `client/`: Svelte + Vite app.
- `test/`: engine, server, client-rule and browser tests.
