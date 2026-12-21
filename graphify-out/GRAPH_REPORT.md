# Graph Report - escova  (2026-12-21)

## Corpus Check
- 72 files · ~32,037 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 653 nodes · 1228 edges · 42 communities (33 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ff00891c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- e2e.browser.test.js
- index.js
- Lobby.svelte
- Room
- RoomManager
- Escova rules and the rules as implemented
- Board.svelte
- Accounts
- Technical and design decisions
- steps
- constants.js
- devDependencies
- package.json
- svelte
- Select.svelte
- scripts
- Modal.svelte
- persistence.test.js
- eslint.config.mjs
- full-game.test.js
- CLAUDE.md
- AccountPanel.svelte
- Game
- GameOver.svelte
- connection.js
- Round
- view.js
- Player
- game.test.js
- TeamPicker.svelte
- server.test.js
- client-static.test.js
- Motion
- e2e.browser.test.js
- @sveltejs/vite-plugin-svelte
- StallBanner.svelte
- Card
- RoomManager.js
- RoomStore
- CardView.svelte
- DeckPile.svelte
- motion.js

## God Nodes (most connected - your core abstractions)
1. `Room` - 61 edges
2. `Technical and design decisions` - 32 edges
3. `RoomManager` - 25 edges
4. `Accounts` - 22 edges
5. `request()` - 22 edges
6. `Round` - 21 edges
7. `Player` - 20 edges
8. `Game` - 19 edges
9. `Deck` - 18 edges
10. `Card` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Motion follows a fixed rulebook` --references--> `motionScale()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `The engine takes an injectable random source` --references--> `Deck`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Deck.js
- `The table is one piece` --references--> `seatsAround()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Team choice and ready flags live in `Room`` --references--> `Game`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Game.js

## Import Cycles
- None detected.

## Communities (42 total, 9 thin omitted)

### Community 0 - "e2e.browser.test.js"
Cohesion: 0.31
Nodes (7): Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), signIn(), handler()

### Community 1 - "index.js"
Cohesion: 0.23
Nodes (15): DECK_SIZE, createRoomSchema, credentialsSchema, joinRoomSchema, loginSchema, pauseSchema, playSchema, preferencesSchema (+7 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.11
Nodes (18): code, copied, create(), error, goal, goalNumber, goalOk, join() (+10 more)

### Community 4 - "RoomManager"
Cohesion: 0.09
Nodes (5): Abandoned games, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager, StallClock

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (37): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+29 more)

### Community 6 - "Board.svelte"
Cohesion: 0.08
Nodes (20): actionOk, captureOk, capturing, discardOk, error, handCard, me, myTurn (+12 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.06
Nodes (28): Account and preferences live in the slide-in menu, Constants have one home, Custom select, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Every overlay is one `Modal`, Game-over is one dialog, not two (+20 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "constants.js"
Cohesion: 0.22
Nodes (12): DECK_STYLE, PRIMEIRA_VALUE, RANK_VALUE, RANKS, SETE_BELO, SUIT, SUITS, leader() (+4 more)

### Community 11 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, concurrently@^10.1.0, @eslint/eslintrc@^3.3.7, @eslint/js@^10.0.1, playwright-core@^1.66.0, socket.io-client@^4.8.4, tailwindcss@^4.3.5, concurrently (+5 more)

### Community 12 - "package.json"
Cohesion: 0.22
Nodes (8): allowScripts, esbuild@0.25.12, engines, node, name, private, type, version

### Community 13 - "svelte"
Cohesion: 0.25
Nodes (8): dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.61.1, zod@^4.6.7, express, socket.io, zod

### Community 14 - "Select.svelte"
Cohesion: 0.09
Nodes (17): LABELS, options, active, button, id, keydown(), { label, options, value, onchange }, move() (+9 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 16 - "Modal.svelte"
Cohesion: 0.10
Nodes (13): { history, onclose }, open, RESULTS, { open = $bindable(false), inRoom = false }, dialog, { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children }, open, { summary, onclose } (+5 more)

### Community 17 - "persistence.test.js"
Cohesion: 0.16
Nodes (6): findMove(), finishGame(), fourPlayerRoom(), seeded(), startRoom(), findMove()

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "full-game.test.js"
Cohesion: 0.26
Nodes (9): HAND_SIZE, PLAYER_COUNTS, START_TABLE_SIZE, TARGET_SCORE, TEAMS, VISIBILITIES, findMove(), playEngineGame() (+1 more)

### Community 21 - "AccountPanel.svelte"
Cohesion: 0.11
Nodes (17): canRegister, error, history, name, password, showHistory(), signOut(), username (+9 more)

### Community 22 - "Game"
Cohesion: 0.24
Nodes (3): The engine takes an injectable random source, Game, attributeRound()

### Community 23 - "GameOver.svelte"
Cohesion: 0.17
Nodes (12): canSwap, CATEGORIES, error, home(), myVote, replay(), swap, totals (+4 more)

### Community 24 - "connection.js"
Cohesion: 0.21
Nodes (11): menuOpen, accountSession, dismissRoundSummary(), login(), notice, publicRooms, register(), roomState (+3 more)

### Community 25 - "Round"
Cohesion: 0.13
Nodes (3): Deck, Round, scripted()

### Community 26 - "view.js"
Cohesion: 0.25
Nodes (11): activeDialog(), canCapture(), canDiscard(), motionScale(), prune(), seatsAround(), selectionSum(), SLOTS (+3 more)

### Community 27 - "Player"
Cohesion: 0.18
Nodes (4): Player, c(), scripted(), twoPlayers()

### Community 28 - "game.test.js"
Cohesion: 0.30
Nodes (5): isEscova(), isValidCapture(), sumValues(), findMove(), findMove()

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.16
Nodes (13): play(), error, me, outgoing, send(), setReady(), slots, { view } (+5 more)

### Community 30 - "server.test.js"
Cohesion: 0.20
Nodes (6): EVENTS, accountsDb, clients, emit(), readyUp(), { server, io }

### Community 31 - "client-static.test.js"
Cohesion: 0.22
Nodes (5): MIGRATIONS, DEFAULT_DECK_STYLE, DIST, { server, io }, walk()

### Community 33 - "e2e.browser.test.js"
Cohesion: 0.29
Nodes (3): myTurnLabel(), pageOnTurn(), { server, io }

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

### Community 35 - "StallBanner.svelte"
Cohesion: 0.29
Nodes (5): banner, error, now, setPaused(), { view }

### Community 41 - "motion.js"
Cohesion: 0.33
Nodes (3): { player, info, you = false, current = false, placement = '', index = 0 }, motion, svelte

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `e2e.browser.test.js`, `RoomManager`, `Escova rules and the rules as implemented`, `Game`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Running games are saved after every change`) actually correct?**
  _`RoomManager` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `RoomManager`, `RoomManager.js`, `Technical and design decisions`, `persistence.test.js`, `full-game.test.js`, `Game`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Should `Room` be split into smaller, more focused modules?**
  _Cohesion score 0.06561085972850679 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `index.js`, `e2e.browser.test.js`, `RoomManager.js`, `persistence.test.js`, `server.test.js`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `RoomManager` be split into smaller, more focused modules?**
  _Cohesion score 0.08708708708708708 - nodes in this community are weakly interconnected._