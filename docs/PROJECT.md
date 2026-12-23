# Escova: project handoff

Read this first when starting a new chat. It says what the project is, what exists, how it is built and run, what was decided, and what comes next. The rules of the game are in [RULES.md](RULES.md). The reasons behind code decisions are in [DECISIONS.md](DECISIONS.md).

## What it is

Escova is the Brazilian card game escopa (escova is the name used in this code). It is played in the browser by 2 or 4 people, online, in rooms. The UI is in Portuguese. The code, comments and docs are in English.

- Repository: `github.com/evertonfragoso/escova`
- Working branch: `overhaul`. The original `master` is the old code, kept for reference only.
- Owner: Everton Fragoso. He makes the rule decisions and reviews the changes before pushing.

## Status

The game is playable end to end: lobby, rounds, scoring, escovas, sete belo, game over, rematch, leave, reconnect, and the score breakdown.

Built in this order (the committed plan):
1. Turn system
2. Round management
3. Scoring
4. End-game detection
5. Team turn enforcement (fixed seat order, see [RULES.md](RULES.md))
6. Disconnect handling
7. Client on the new protocol
8. Svelte and Vite client, then Tailwind styling

Available to players today, all reachable from the UI:
- Create or join a room for 2 or 4 players: private (joined by code) or public (listed in the lobby). Choose a team, ask an opponent to swap, check ready.
- Play rounds with captures, discards, escovas and full scoring. Round-over and game-over dialogs show a per-player breakdown.
- Rematch (with an optional partner swap, 4 players only) or leave to the lobby.
- Reconnect after a reload or a drop. A public game waiting for a dropped player shows a countdown that any player can pause.
- Optional accounts with game history, and a French or Spanish card deck.
- A running game survives a server restart.

Bot players are built (see RULES.md#bots). Not built yet: selected cards visible to opponents, DB viewer, split deploy (open items below).

Verified on 2026-12-23 (branch `overhaul`, commit `76c263c`): `npm run lint` is clean and `npm test` runs 216 tests, of which 211 pass and 5 browser tests are skipped because `CHROME_PATH` was not set. With a Chromium binary, `npm run test:e2e` passes 5 of 5.

## Stack

| Part | Choice |
|---|---|
| Runtime | Node.js 22 or newer, native ES modules (`"type": "module"`) |
| Server | Express 5, Socket.IO 4 |
| Validation | zod 4 (socket payloads) |
| Client | Svelte 5 (runes), Vite 8 |
| Styling | Tailwind CSS 4, through `@tailwindcss/vite` |
| Database | Accounts, sessions, game history and running games live in SQLite (`node:sqlite`). Lobbies live in memory. |
| Tests | Node's built-in test runner, `socket.io-client` for socket tests, `playwright-core` for browser tests |

## Layout

```
shared/           Used by the server and the browser. Browser-safe.
  constants.js      Every game rule value and limit (single source of truth)
  events.js         Socket event names (no imports)
  protocol.js       zod schemas for socket payloads
  engine/           Pure game logic, no I/O
    Card.js           A card: rank, suit, value
    Deck.js           40-card deck, shuffle, draw (injectable rng)
    Game.js           Rounds in a row, scores, winner, history
    Player.js         A seat: hand, captured cards, escovas, public view
    Round.js          One round: turns, plays, captures, dealing, round end
    rules.js          Capture validation and escova detection
    scoring.js        Round scoring by team, and attribution to players

server/           Socket server. Node only.
  config.js         Server settings from environment variables
  index.js          Express + Socket.IO, event handlers, serves client/dist
  Accounts.js       Accounts, sessions, preferences and game history (SQLite)
  Database.js       SQLite connection and numbered schema migrations
  RoomStore.js      Saves running games so they survive a restart
  Room.js           One room: seats, tokens, sockets, game, rematch, leave, bots, forfeit and the vote to end
  RoomManager.js    Creates, finds and removes rooms; cleanup timers
  bots/             Bot players
    Bot.js            Base class: a Player that lists its legal moves
    EasyBot.js        Simple single-card-pair captures; occasionally misses them and discards
    NormalBot.js      Greedy scorer with discard protection, flashy escova bonus and small noise
    HardBot.js        Stricter scoring plus value-weighted threat and escova-risk lookahead
    createBot.js      Difficulty name to class
  StallClock.js     Countdown for a seat holding a public game up. Pausable, with a capped pause budget

client/           Svelte + Vite app
  index.html
  public/           Served as-is: favicon, card images, background, badges
  src/
    main.js           Mounts the app and imports the CSS
    App.svelte        Chooses lobby or board, and which end dialog shows
    components/
      AbandonPoll.svelte      Offline seat notice and the vote to end the game
      AccountPanel.svelte     Sign in, register, sign out, open the history
      Board.svelte            The game screen: scores, seats, table, hand, actions, captured
      CardView.svelte         One card (a button when playable, a labelled image otherwise)
      DeckPicker.svelte       Select for the card art (French or Spanish)
      DeckPile.svelte         Visual deck pile with the count (visual only)
      ForfeitDialog.svelte    Confirmation before giving up a game
      GameOver.svelte         Game-end dialog: totals, rematch, leave
      HistoryDialog.svelte    Past games and win/loss totals for the account
      Lobby.svelte            Create or join a room; waiting room
      Menu.svelte             Slide-in menu: account and preferences
      Modal.svelte            Native dialog wrapper: centred box or right-hand drawer
      RoundOver.svelte        Round-end dialog
      ScoreTable.svelte       Points table shared by both dialogs
      StallBanner.svelte      Disconnect countdown with pause and resume
      Seat.svelte             One chair on the table: name, team, hand pips, captured count, badges
      Select.svelte           Styled listbox dropdown (replaces the native select)
      TeamPicker.svelte       Team columns, ready checkbox, swap requests
      TextField.svelte        Labelled text input
    lib/
      accountSession.js   This browser's sign-in token (localStorage)
      connection.js       The socket, stores for server state, request helper, leave and the account sign-in with its saved preferences
      motion.js           Card flights (hand, table, piles): arcs, shorter exits, less animation with use
      deckStyle.js        This browser's card art choice (localStorage), applied to <html data-deck> also saved to the account when signed in
      session.js          Remembers this browser's seat (localStorage)
      view.js             Button rules, selection cleanup, which dialog to show
    styles/app.css    Tailwind layer, card sprite offsets, table and seat styles

test/           Unit, server, static, and browser tests (see Testing)
docs/           RULES.md, DECISIONS.md, PROJECT.md (this file)
.github/workflows/ci.yml    Lint and test on every push and pull request
graphify-out/               Generated code knowledge graph (see CLAUDE.md). Do not edit by hand.
```

## Running it

```bash
npm install
npm start                  # builds the client, then serves http://localhost:3000
npm run dev                # game server on :3000 and Vite on http://localhost:5173
PORT=8080 npm start        # another port
```

Settings in `server/config.js`:
- `PORT`, default 3000
- `ROOM_GRACE_MS`, default 10 minutes. A started game with nobody connected is removed after this.
- `TURN_TIMEOUT_MS`, default 2 minutes. A public game whose seat on turn is disconnected is abandoned after this.
- `TURN_PAUSE_MAX_MS`, default 5 minutes. The total time another player can pause that countdown, per stall.
- `UNJOINED_ROOM_MS`, default 1 minute. A room that was created but never joined is removed after this.
- `DB_FILE`, default `data/escova.db`. The SQLite file with accounts, sessions, game history and running games. It is created, folder included, on first start, and upgraded in place when a new version adds tables. Stop the server before copying it as a backup. Delete it to wipe everything, or set it to `:memory:` for a run that keeps nothing.

## Testing

```bash
npm run lint                                      # ESLint
npm test                                          # unit, server, static (runs vite build first)
CHROME_PATH=/path/to/chromium npm run test:e2e    # browser tests (opt-in)
```

- `CHROME_PATH` can point to any Chromium-based browser. Owner uses Brave: `/usr/bin/brave-browser-stable`. Brave has not been run through the suite yet.
- Browser tests fail on any HTTP error or JS error on any page.
- `npm run lint` runs ESLint (neostandard plus the Svelte rules). `shared/` gets browser globals only, so Node-only code there fails lint.
- CI (`.github/workflows/ci.yml`) runs `npm run lint` and `npm test` with Chrome on every push and pull request. `CHROME_PATH` is set there, so the browser tests run too.
- Engine tests use seeded random generators, so every game is repeatable.

## Files you should not change without reading the docs

- `shared/constants.js` is the only place a rule value is defined. Other modules import it.
- `shared/engine/Round.js` and `Game.js` enforce the rules. Their behaviour is checked by `test/full-game.test.js`, which plays complete games and checks each round.
- `server/Room.js` decides who can see what. Each seat gets its own state (see [DECISIONS.md](DECISIONS.md)).

## Conventions

- JavaScript: 2-space indentation, no semicolons, classes for stateful things, shared logic in one place.
- Svelte: Svelte 5 runes. A prop must not be named `state`, because it clashes with the `$state` rune.
- Comments: explain why, not what. Rules and decisions are not written inline. They go in the docs, and the comment links to the section. Do not write "will be done in step N": write a TODO that says what is missing.
- Use native HTML where it exists: `<dialog>`, `<output>`, `<button>`, `<details>`, `<fieldset>`. Prefer newer standard elements when browsers support them.
- Tailwind first: use utilities and theme tokens; custom CSS only when Tailwind has nothing. See [DECISIONS.md#styling-is-tailwind-first](DECISIONS.md#styling-is-tailwind-first).
- Tailwind preflight resets margins. A modal dialog therefore needs `margin: auto` set explicitly.

## Decisions made with the owner

These are settled. Details are in [RULES.md](RULES.md) and [DECISIONS.md](DECISIONS.md).

- 2 or 4 players only. 4-player seats alternate teams A, B, A, B.
- Round 1 starts at seat 1. Each later round starts one seat after the previous starter, wrapping around. A rematch resets to seat 1.
- Escova counts on the last play too. Only a discard on the last play is not an escova.
- Leftover table cards go to the last capturer at the end of a round.
- The target is chosen when the room is created: any integer 11 to 99, default 11. A tie at the target keeps the game going.
- Lobby: players pick a team and check ready. The game starts when the room is full and everyone is ready.
- Captured piles are public. Hands are private.
- Team points are split among players for the breakdown table. Rules for the split are in [RULES.md#player-points](RULES.md#player-points).
- Rematch: partners swap only when all seats agree, and only in 4-player games.
- Client: Svelte + Vite. Vanilla JS was tried and dropped.

## Open items

Ordered as the owner has asked, unless noted.

1. **Game-over browser test.** Play a full game through the UI, including the rematch, the breakdown table, and leaving to the lobby. The server side is tested. The UI is not.
2. **Captured-card browser check.** A real capture, then the captured-cards disclosure.
3. **Deploy setup.** A Dockerfile or Procfile, and more settings in `server/config.js`. Behind a reverse proxy, `socket.handshake.address` is the proxy's address, so the login lockout would treat every player as one source. Decide how to read the real client address (for example `X-Forwarded-For`, trusted from the proxy only) before deploying.
4. **Polish pass.** Round 1 done (felt table, seat cards, one action button, card flights, dialog and list motion, reduced-motion). Round 2 done (lobby redesign, slide-in menu with account and preferences, custom deck select, `Modal`). Round 3 done (one table: rim, felt, seats on the edge, house inset, hand tray; Board, Seat and DeckPile on Tailwind utilities). Round 4 done (captured cards fly to the capturer's pile). Round 5 done (leaving a game: forfeit and vote to end, see RULES.md). Still open, in this order: check on a real phone; rubber band and drag; sound.
5. **Brave run.** Run `test:e2e` with `CHROME_PATH=/usr/bin/brave-browser-stable` and record the result.
6. **Bot players.** Done (see RULES.md#bots). Follow-ups from the review of 2026-12-23 are in the list below.
7. **Show selected cards.** Opponents can see player selected table cards before they submit a capture or discard.
8. **DB viewer.** Add a DB viewer endpoint to see tables contents, with a token authentication: server console shows a password token/hash to be used in browser in order the see DB
9. **Deploy back and front end separately**: Add steps to deploy the frontend to GH pages and also the backend to the chosen service (to be determined)

## Queued from the review of 2026-12-23

In this order, one at a time:

1. **Table cards sometimes unselectable.** Suspected cause: a card on its way out is made `inert` and keeps it when the same card id is dealt again before the exit animation ends. Reproduce first, then fix.
2. **Bot picker.** Every difficulty select in the lobby shares one value, so changing one changes all. Keep the choice per slot, and use the styled `Select` instead of the native one.
3. **Seat chips overlap the table edge.** The side seats are wider than their column by about 10px.
4. **Bot pacing.** Bots play all their turns at once, so players cannot follow them. Move bot turns to a scheduler with a delay. This also removes the pause after a declined vote, where bots only resume once the notice is dismissed.
5. **The next round waits for the round dialog.** The next round starts at once, so players who close the dialog first can act before the others. Start it when every human has closed the dialog.
6. **Bot discards.** Done: Normal and Hard now penalize discarding the sete belo, diamonds and high primeira cards (see DECISIONS.md#bots-are-seats-that-play-on-the-server).

## Known limits

- Lobbies are not saved. A game that was running survives a restart, but every seat starts offline and the usual disconnect timers apply.
- One server process. Rooms cannot be shared across processes.
- Accounts are optional. A guest's seat is held only by a token in the browser's localStorage. An account's seat can also be retaken by signing in.
- The game-over dialog and rematch are covered only at server level and in unit tests.
- Private rooms never time out. A seat that never comes back blocks the game until the connected players vote to end it (see RULES.md#leaving-a-game) or everyone leaves. The grace timer only removes rooms with nobody connected.
- Only finished games and public games abandoned by the turn timeout are recorded in history. An unfinished game removed by the grace timer is not recorded.
- A player who comes back after their game ended is told only that it ended. The server cannot tell an abandoned game from a grace-removed room or a restart.
- The pause budget is per stall, not per seat or player: a seat that reconnects and drops again gets a fresh budget.
- No password change, reset or account deletion.
- The login throttle is kept in memory, resets on restart, and is keyed by username and client address.
- Expired sessions are deleted only when their token is used again. Nothing purges the rest.
- `node:sqlite` is still experimental: Node 22.23.5 prints an ExperimentalWarning when it loads.

## History of notable decisions

- The old code used socket ids as player ids. That lost the seat on reconnect. Seats now have their own ids, and tokens are separate.
- The old client was vanilla JS. It was replaced by Svelte and Vite.
- Round start was originally seat-rotated. Then changed to seat 1 every round, per the owner. It was then reverted back to the original rule: rotating starter.
- A bug found while testing: captures were capped at 3 table cards. The real limit is the deck size.
- Two bugs found in the UI: the hand card did not count in the sum, and a round dialog appeared after the game dialog.

## Working style with the owner

- Direct and practical. Answer first, then detail.
- Ask before deciding a rule. Give a default and a reason, and wait for a yes.
- Ship as a tarball in `/mnt/user-data/outputs`, after tests pass.
- Do not push to the repository. The owner pushes changes after reviewing them.
