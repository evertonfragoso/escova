# Escova agent guide

Escova is a browser game of escopa (called escova in this project) for two or four players. The UI is in Portuguese; source code and project docs are in English.

## Read before changing behavior

- Read [docs/RULES.md](docs/RULES.md) before changing game, lobby, account, reconnect, or visibility behavior. It describes the rules as implemented.
- Read [docs/DECISIONS.md](docs/DECISIONS.md) before changing architecture or UI patterns. It explains why the code is shaped this way.
- [docs/PROJECT.md](docs/PROJECT.md) is a broad handoff and may contain stale status or test counts. Check current source, tests, and git state before relying on those details.
- `CLAUDE.md` contains the graphify workflow. When `graphify-out/graph.json` exists, run `graphify query "<question>"` before searching or reading source for a codebase question. Use graph results to locate relevant source. After source changes, run `graphify update .`; do not edit generated graph files by hand.

Ask the owner before changing a game rule or settling an open product decision. Keep implementation choices consistent with the existing decisions when the docs already answer the question.

## Code map

- `shared/constants.js`: shared game values and limits; keep each rule value in one place.
- `shared/engine/`: pure game and scoring logic. Avoid I/O and server dependencies here.
- `shared/protocol.js`: zod schemas for socket payloads.
- `server/Room.js`, `RoomManager.js`, and `index.js`: room state, lifecycle, sockets, validation boundary, broadcasts, persistence hooks, and bot scheduling.
- `server/Accounts.js`, `Database.js`, and `RoomStore.js`: accounts/history, SQLite migrations, and snapshots of started games.
- `server/config.js`: server environment settings.
- `server/bots/`: server-side bot strategies.
- `client/src/components/`: Svelte UI; `client/src/lib/`: client state and view helpers; `client/src/styles/app.css`: Tailwind setup and CSS that utilities do not cover.
- `test/`: engine, server, client-rule, static, and browser tests.

## Keep these invariants

- The server is authoritative. Validate socket input before it reaches room or game state.
- A socket is bound to one seat. Seat IDs are public; reconnect tokens are secret. Build each player's state separately and never include another player's hand.
- Shared code must remain browser-safe. `shared/protocol.js` is server-side because it imports zod.
- Started games are persisted; lobbies are in memory. The app currently assumes one server process.
- Add SQLite schema changes as new numbered migrations. Never edit a migration that may already have shipped.
- Bots are server-side seats and must use legal moves from the engine.
- Use Svelte 5 runes. Do not name a component prop `state`; it conflicts with `$state`.
- Prefer native HTML controls and Tailwind utilities/theme tokens. Follow the accessibility and keyboard behavior in existing components. Use custom CSS only where Tailwind has no suitable answer.
- Keep comments focused on why. Put rule definitions and durable design rationale in the docs, and link to the relevant section from code when useful.

## Commands

Requires Node.js 22.13+ (or 24+), matching `package.json`.

```sh
npm install
npm run dev
npm start
npm run lint
npm test
CHROME_PATH=/path/to/chromium npm run test:e2e
```

`npm test` builds the client first. Browser tests use `playwright-core` and are skipped when `CHROME_PATH` is unset. On the owner's machine the intended browser path is `/usr/bin/brave-browser-stable`; confirm that binary exists in the current environment before reporting a browser run as successful. CI runs lint and tests with a browser configured.

## Verified implementation snapshot

Checked on 2026-12-26 in this checkout (`master`, `99a1784`). The docs handoff names branch `master` and older test totals; do not copy those as current facts.

Implemented in the inspected code:

- Rooms, public/private lobby, team and ready flow, game rounds/scoring, forfeit, abandon vote, reconnect, accounts/history, and persistence for started games.
- Server-side Easy/Normal/Hard bots, per-empty-slot difficulty selection, and delayed bot turns (`BOT_DELAY_MS`). The next round waits until all human seats are ready.
- Per-seat private hands and public captured piles. The board has a captured-card `<details>` disclosure.
- `/_db` is enabled on normal server startup with a random token and Basic authentication. It paginates 50 rows at a time (the old handoff says 200).
- Five Playwright browser cases exist: reconnect/play, a discard-only round, four-player lobby/turn display, forfeit, and abandon vote.

Still missing or not verified:

- Opponents do not see another player's in-progress card selection before the move is submitted.
- There is no browser test for a real capture and captured-card disclosure, nor an end-to-end game-over/rematch/return-to-lobby path.
- Deployment setup and separate frontend/backend deployment are unresolved. Before proxy deployment, decide how to trust and obtain the real client address for login throttling.
- Real-phone review, touch/drag polish, and sound remain product work listed in the handoff.
- `CHROME_PATH=/usr/bin/brave-browser-stable npm run test:e2e` could not launch here because that executable was absent. Treat browser behavior as unverified until run with an available Chromium binary.

Verification run for this snapshot: `npm run lint` passed; `npm test` passed 221 tests with 5 browser tests skipped (226 total); the browser command failed at launch because the configured Brave executable was not found. Re-run checks after relevant changes rather than treating this snapshot as permanent.
