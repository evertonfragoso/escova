# Graph Report - escova  (2026-12-23)

## Corpus Check
- 81 files · ~38,854 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 726 nodes · 1417 edges · 37 communities (31 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `41c17f31`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- e2e.browser.test.js
- AccountPanel.svelte
- Lobby.svelte
- Room
- RoomManager
- Escova rules and the rules as implemented
- Board.svelte
- index.js
- Technical and design decisions
- steps
- constants.js
- devDependencies
- package.json
- svelte
- client-static.test.js
- scripts
- Modal.svelte
- Accounts
- eslint.config.mjs
- ScoreTable.svelte
- CLAUDE.md
- bots-ai.test.js
- server.test.js
- GameOver.svelte
- connection.js
- Round
- StallClock
- AbandonPoll.svelte
- client-static.test.js
- TeamPicker.svelte
- Database
- e2e.browser.test.js
- App.svelte
- RoomStore
- @sveltejs/vite-plugin-svelte
- StallBanner.svelte
- Abandoned games

## God Nodes (most connected - your core abstractions)
1. `Room` - 76 edges
2. `Technical and design decisions` - 34 edges
3. `RoomManager` - 29 edges
4. `request()` - 26 edges
5. `Player` - 23 edges
6. `Accounts` - 22 edges
7. `Round` - 21 edges
8. `Game` - 20 edges
9. `Escova rules and the rules as implemented` - 19 edges
10. `Card` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Motion follows a fixed rulebook` --references--> `motionScale()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `The table is one piece` --references--> `seatsAround()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `Abandoned games` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Abandoned games` --references--> `StallClock`  [INFERRED]
  docs/DECISIONS.md → server/StallClock.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js

## Import Cycles
- None detected.

## Communities (37 total, 6 thin omitted)

### Community 0 - "e2e.browser.test.js"
Cohesion: 0.33
Nodes (9): Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), playBotTurns(), recordGame(), signIn() (+1 more)

### Community 1 - "AccountPanel.svelte"
Cohesion: 0.11
Nodes (17): canRegister, error, history, name, password, showHistory(), signOut(), username (+9 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.10
Nodes (20): code, copied, create(), error, goal, goalNumber, goalOk, join() (+12 more)

### Community 3 - "Room"
Cohesion: 0.06
Nodes (3): Room, lobby(), seeded()

### Community 4 - "RoomManager"
Cohesion: 0.16
Nodes (4): Forfeit and the vote to end are separate paths, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (40): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+32 more)

### Community 6 - "Board.svelte"
Cohesion: 0.05
Nodes (41): actionOk, captureOk, capturing, discardOk, error, forfeiting, handCard, me (+33 more)

### Community 7 - "index.js"
Cohesion: 0.20
Nodes (18): DECK_SIZE, abandonVoteSchema, botAddSchema, botRemoveSchema, createRoomSchema, credentialsSchema, joinRoomSchema, loginSchema (+10 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.08
Nodes (25): Account and preferences live in the slide-in menu, Constants have one home, Custom select, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Every overlay is one `Modal`, Game-over is one dialog, not two (+17 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "constants.js"
Cohesion: 0.06
Nodes (37): BOT_NAMES, DECK_STYLE, HAND_SIZE, PLAYER_COUNTS, RANK_VALUE, RANKS, SETE_BELO, START_TABLE_SIZE (+29 more)

### Community 11 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, concurrently@^10.1.0, @eslint/eslintrc@^3.3.7, @eslint/js@^10.0.1, playwright-core@^1.66.0, socket.io-client@^4.8.4, tailwindcss@^4.3.5, concurrently (+5 more)

### Community 12 - "package.json"
Cohesion: 0.22
Nodes (8): allowScripts, esbuild@0.25.12, engines, node, name, private, type, version

### Community 13 - "svelte"
Cohesion: 0.25
Nodes (8): dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.61.1, zod@^4.6.7, express, socket.io, zod

### Community 14 - "client-static.test.js"
Cohesion: 0.09
Nodes (17): LABELS, options, active, button, id, keydown(), { label, options, value, onchange }, move() (+9 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 16 - "Modal.svelte"
Cohesion: 0.20
Nodes (5): { history, onclose }, open, RESULTS, dialog, { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children }

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "ScoreTable.svelte"
Cohesion: 0.22
Nodes (7): open, { summary, onclose }, title, { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound

### Community 21 - "bots-ai.test.js"
Cohesion: 0.17
Nodes (9): Bots are seats that play on the server, Bot, BOT_CLASSES, createBot(), EasyBot, HardBot, NormalBot, PRIMEIRA_VALUE (+1 more)

### Community 22 - "server.test.js"
Cohesion: 0.16
Nodes (6): config, accountsDb, clients, emit(), readyUp(), { server, io }

### Community 23 - "GameOver.svelte"
Cohesion: 0.17
Nodes (12): canSwap, CATEGORIES, error, home(), myVote, replay(), swap, totals (+4 more)

### Community 24 - "connection.js"
Cohesion: 0.32
Nodes (11): accountSession, applyPreferences(), chooseDeck(), login(), register(), request(), resume(), resumeAccount() (+3 more)

### Community 25 - "Round"
Cohesion: 0.08
Nodes (8): Team choice and ready flags live in `Room`, The engine takes an injectable random source, Deck, Game, Round, playEngineGame(), seeded(), scripted()

### Community 27 - "AbandonPoll.svelte"
Cohesion: 0.29
Nodes (7): error, nameOf(), names(), offline, poll, send(), { view }

### Community 28 - "client-static.test.js"
Cohesion: 0.25
Nodes (4): MIGRATIONS, DIST, { server, io }, walk()

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.15
Nodes (12): addBot(), difficulty, error, isCreator, me, outgoing, removeBot(), send() (+4 more)

### Community 31 - "e2e.browser.test.js"
Cohesion: 0.29
Nodes (3): myTurnLabel(), pageOnTurn(), { server, io }

### Community 32 - "App.svelte"
Cohesion: 0.29
Nodes (5): menuOpen, { open = $bindable(false), inRoom = false }, dismissRoundSummary(), roomState, roundSummary

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

### Community 35 - "StallBanner.svelte"
Cohesion: 0.16
Nodes (10): error, forfeit(), open, { team, capacity, onclose }, banner, error, now, setPaused() (+2 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `e2e.browser.test.js`, `RoomManager`, `Abandoned games`, `Escova rules and the rules as implemented`, `bots-ai.test.js`, `Round`, `Database`?**
  _High betweenness centrality (0.170) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Room` (e.g. with `Forfeit and the vote to end are separate paths` and `Team choice and ready flags live in `Room``) actually correct?**
  _`Room` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `AccountPanel.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.11052631578947368 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `RoomManager`, `constants.js`, `bots-ai.test.js`, `server.test.js`, `Round`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Forfeit and the vote to end are separate paths`) actually correct?**
  _`RoomManager` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.09881422924901186 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `Room`, `Abandoned games`, `index.js`, `constants.js`, `server.test.js`, `e2e.browser.test.js`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._