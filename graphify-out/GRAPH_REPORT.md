# Graph Report - escova  (2026-12-23)

## Corpus Check
- 81 files · ~37,076 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 719 nodes · 1390 edges · 33 communities (30 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00a65efe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- e2e.browser.test.js
- constants.js
- Lobby.svelte
- Room
- RoomManager
- Escova rules and the rules as implemented
- Board.svelte
- persistence.test.js
- Technical and design decisions
- steps
- Card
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
- bots-ai.test.js
- Game
- GameOver.svelte
- connection.js
- Round
- Deck
- AbandonPoll.svelte
- game.test.js
- TeamPicker.svelte
- scoring.js
- @sveltejs/vite-plugin-svelte
- StallBanner.svelte

## God Nodes (most connected - your core abstractions)
1. `Room` - 76 edges
2. `Technical and design decisions` - 33 edges
3. `RoomManager` - 29 edges
4. `request()` - 26 edges
5. `Accounts` - 22 edges
6. `Player` - 22 edges
7. `Round` - 21 edges
8. `Game` - 20 edges
9. `Card` - 19 edges
10. `Escova rules and the rules as implemented` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Motion follows a fixed rulebook` --references--> `motionScale()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Forfeit and the vote to end are separate paths` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Running games are saved after every change` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Accounts are optional and live in SQLite` --references--> `createServer()`  [INFERRED]
  docs/DECISIONS.md → server/index.js

## Import Cycles
- None detected.

## Communities (33 total, 3 thin omitted)

### Community 0 - "e2e.browser.test.js"
Cohesion: 0.10
Nodes (11): DeckStyle, Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), signIn(), handler() (+3 more)

### Community 1 - "constants.js"
Cohesion: 0.06
Nodes (52): canRegister, error, history, name, password, signOut(), username, LABELS (+44 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.10
Nodes (19): code, copied, create(), error, goal, goalNumber, goalOk, join() (+11 more)

### Community 3 - "Room"
Cohesion: 0.06
Nodes (4): Forfeit and the vote to end are separate paths, Room, lobby(), seeded()

### Community 4 - "RoomManager"
Cohesion: 0.08
Nodes (5): Abandoned games, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager, StallClock

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (38): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+30 more)

### Community 6 - "Board.svelte"
Cohesion: 0.05
Nodes (41): actionOk, captureOk, capturing, discardOk, error, forfeiting, handCard, me (+33 more)

### Community 7 - "persistence.test.js"
Cohesion: 0.06
Nodes (10): Accounts, scryptAsync, MIGRATIONS, RoomStore, findMove(), accountsDb, clients, emit() (+2 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.06
Nodes (28): Account and preferences live in the slide-in menu, Constants have one home, Custom select, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Every overlay is one `Modal`, Game-over is one dialog, not two (+20 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "Card"
Cohesion: 0.16
Nodes (8): RANKS, SUITS, Card, c(), scripted(), twoPlayers(), c(), c()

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
Cohesion: 0.21
Nodes (11): active, button, id, keydown(), { label, options, value, onchange }, move(), open, pick() (+3 more)

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 16 - "Modal.svelte"
Cohesion: 0.12
Nodes (9): { history, onclose }, open, RESULTS, { open = $bindable(false), inRoom = false }, dialog, { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children }, open, { summary, onclose } (+1 more)

### Community 17 - "persistence.test.js"
Cohesion: 0.23
Nodes (4): PLAYER_COUNTS, fourPlayerRoom(), seeded(), startRoom()

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "full-game.test.js"
Cohesion: 0.17
Nodes (6): TARGET_SCORE, Player, findMove(), playEngineGame(), seeded(), scripted()

### Community 21 - "bots-ai.test.js"
Cohesion: 0.20
Nodes (7): Bot, BOT_CLASSES, createBot(), EasyBot, HardBot, NormalBot, card()

### Community 22 - "Game"
Cohesion: 0.19
Nodes (5): The engine takes an injectable random source, Game, attributeRound(), findMove(), finishGame()

### Community 23 - "GameOver.svelte"
Cohesion: 0.17
Nodes (12): canSwap, CATEGORIES, error, home(), myVote, replay(), swap, totals (+4 more)

### Community 24 - "connection.js"
Cohesion: 0.18
Nodes (18): menuOpen, showHistory(), accountSession, applyPreferences(), chooseDeck(), dismissRoundSummary(), fetchHistory(), login() (+10 more)

### Community 27 - "AbandonPoll.svelte"
Cohesion: 0.29
Nodes (7): error, nameOf(), names(), offline, poll, send(), { view }

### Community 28 - "game.test.js"
Cohesion: 0.26
Nodes (7): HAND_SIZE, START_TABLE_SIZE, isEscova(), isValidCapture(), sumValues(), findMove(), findMove()

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.15
Nodes (12): addBot(), difficulty, error, isCreator, me, outgoing, removeBot(), send() (+4 more)

### Community 30 - "scoring.js"
Cohesion: 0.43
Nodes (6): PRIMEIRA_VALUE, SUIT, leader(), mapTeams(), primeiraTotal(), scoreRound()

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

### Community 35 - "StallBanner.svelte"
Cohesion: 0.16
Nodes (10): error, forfeit(), open, { team, capacity, onclose }, banner, error, now, setPaused() (+2 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Room` connect `Room` to `constants.js`, `RoomManager`, `persistence.test.js`, `Technical and design decisions`, `persistence.test.js`, `full-game.test.js`, `Game`, `Round`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Room` (e.g. with `Forfeit and the vote to end are separate paths` and `Team choice and ready flags live in `Room``) actually correct?**
  _`Room` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `e2e.browser.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09538461538461539 - nodes in this community are weakly interconnected._
- **Why does `Technical and design decisions` connect `Technical and design decisions` to `e2e.browser.test.js`, `Room`, `RoomManager`, `Escova rules and the rules as implemented`, `Game`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Forfeit and the vote to end are separate paths`) actually correct?**
  _`RoomManager` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `constants.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05794556628621598 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `e2e.browser.test.js`, `constants.js`, `Room`, `persistence.test.js`, `persistence.test.js`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._