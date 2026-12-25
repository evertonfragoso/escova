# Graph Report - escova  (2026-12-25)

## Corpus Check
- 81 files · ~39,513 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 738 nodes · 1447 edges · 37 communities (30 shown, 7 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39558d66`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createServer
- Player
- Lobby.svelte
- Room
- RoomManager
- Escova rules and the rules as implemented
- Board.svelte
- constants.js
- Technical and design decisions
- steps
- engine.test.js
- devDependencies
- package.json
- svelte
- client-static.test.js
- scripts
- Modal.svelte
- Accounts
- eslint.config.mjs
- Card.js
- CLAUDE.md
- bots-ai.test.js
- server.test.js
- GameOver.svelte
- connection.js
- Round
- ref_node_assert
- AbandonPoll.svelte
- persistence.test.js
- TeamPicker.svelte
- Game
- game.test.js
- Deck
- RoomStore
- @sveltejs/vite-plugin-svelte
- StallBanner.svelte
- endgame.test.js

## God Nodes (most connected - your core abstractions)
1. `Room` - 79 edges
2. `Technical and design decisions` - 34 edges
3. `RoomManager` - 29 edges
4. `request()` - 28 edges
5. `Player` - 23 edges
6. `Accounts` - 22 edges
7. `Round` - 21 edges
8. `Game` - 20 edges
9. `Escova rules and the rules as implemented` - 19 edges
10. `Card` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Motion follows a fixed rulebook` --references--> `motionScale()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Accounts are optional and live in SQLite` --references--> `createServer()`  [INFERRED]
  docs/DECISIONS.md → server/index.js
- `Bots are seats that play on the server` --references--> `playBotTurns()`  [INFERRED]
  docs/DECISIONS.md → server/index.js
- `The engine takes an injectable random source` --references--> `Deck`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Deck.js

## Import Cycles
- None detected.

## Communities (37 total, 7 thin omitted)

### Community 0 - "createServer"
Cohesion: 0.15
Nodes (14): Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), canBotPlay(), cancelBotTurn(), playBotTurns() (+6 more)

### Community 1 - "Player"
Cohesion: 0.18
Nodes (5): TARGET_SCORE, Player, findMove(), playEngineGame(), seeded()

### Community 2 - "Lobby.svelte"
Cohesion: 0.11
Nodes (18): code, copied, create(), error, goal, goalNumber, goalOk, join() (+10 more)

### Community 3 - "Room"
Cohesion: 0.06
Nodes (3): Forfeit and the vote to end are separate paths, Room, finishGame()

### Community 4 - "RoomManager"
Cohesion: 0.10
Nodes (5): Abandoned games, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager, StallClock

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (40): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+32 more)

### Community 6 - "Board.svelte"
Cohesion: 0.05
Nodes (41): actionOk, captureOk, capturing, discardOk, error, forfeiting, handCard, me (+33 more)

### Community 7 - "constants.js"
Cohesion: 0.07
Nodes (47): canRegister, error, history, name, password, signOut(), username, { caption, rows, teamRound = null, teamTotal } (+39 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.06
Nodes (27): Account and preferences live in the slide-in menu, Constants have one home, Custom select, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Every overlay is one `Modal`, Game-over is one dialog, not two (+19 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "engine.test.js"
Cohesion: 0.16
Nodes (12): HAND_SIZE, START_TABLE_SIZE, isEscova(), isValidCapture(), sumValues(), findMove(), c(), scripted() (+4 more)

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
Cohesion: 0.08
Nodes (20): LABELS, options, active, button, id, keydown(), { label, options, value, onchange, srOnlyLabel, small }, move() (+12 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 16 - "Modal.svelte"
Cohesion: 0.12
Nodes (9): { history, onclose }, open, RESULTS, { open = $bindable(false), inRoom = false }, dialog, { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children }, open, { summary, onclose } (+1 more)

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "Card.js"
Cohesion: 0.23
Nodes (9): RANK_VALUE, RANKS, SETE_BELO, SUITS, leader(), mapTeams(), primeiraTotal(), scoreRound() (+1 more)

### Community 21 - "bots-ai.test.js"
Cohesion: 0.17
Nodes (9): Bots are seats that play on the server, Bot, BOT_CLASSES, createBot(), EasyBot, HardBot, NormalBot, PRIMEIRA_VALUE (+1 more)

### Community 22 - "server.test.js"
Cohesion: 0.25
Nodes (5): accountsDb, clients, emit(), readyUp(), { server, io }

### Community 23 - "GameOver.svelte"
Cohesion: 0.17
Nodes (12): canSwap, CATEGORIES, error, home(), myVote, replay(), swap, totals (+4 more)

### Community 24 - "connection.js"
Cohesion: 0.17
Nodes (19): menuOpen, showHistory(), toggleVisibility(), setReady(), accountSession, applyPreferences(), chooseDeck(), dismissRoundSummary() (+11 more)

### Community 27 - "AbandonPoll.svelte"
Cohesion: 0.29
Nodes (7): error, nameOf(), names(), offline, poll, send(), { view }

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.14
Nodes (15): addBot(), difficulties, DIFFICULTY_LABELS, difficultyFor(), difficultyOptions, error, isCreator, me (+7 more)

### Community 30 - "Game"
Cohesion: 0.17
Nodes (4): Team choice and ready flags live in `Room`, The engine takes an injectable random source, Game, attributeRound()

### Community 31 - "game.test.js"
Cohesion: 0.20
Nodes (4): Card, card(), c(), scripted()

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

### Community 35 - "StallBanner.svelte"
Cohesion: 0.16
Nodes (10): error, forfeit(), open, { team, capacity, onclose }, banner, error, now, setPaused() (+2 more)

### Community 36 - "endgame.test.js"
Cohesion: 0.39
Nodes (3): fourPlayerRoom(), seeded(), startRoom()

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Room` connect `Room` to `Player`, `RoomManager`, `endgame.test.js`, `constants.js`, `bots-ai.test.js`, `ref_node_assert`, `persistence.test.js`, `Game`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Room` (e.g. with `Forfeit and the vote to end are separate paths` and `Team choice and ready flags live in `Room``) actually correct?**
  _`Room` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `createServer` be split into smaller, more focused modules?**
  _Cohesion score 0.14736842105263157 - nodes in this community are weakly interconnected._
- **Why does `Technical and design decisions` connect `Technical and design decisions` to `createServer`, `Room`, `RoomManager`, `Escova rules and the rules as implemented`, `bots-ai.test.js`, `Game`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Forfeit and the vote to end are separate paths`) actually correct?**
  _`RoomManager` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `createServer`, `Room`, `endgame.test.js`, `constants.js`, `server.test.js`, `persistence.test.js`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._