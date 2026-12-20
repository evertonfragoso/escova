# Graph Report - escova  (2026-12-20)

## Corpus Check
- 67 files · ~30,263 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 613 nodes · 1175 edges · 39 communities (29 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8144c004`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ref_node_assert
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
- scoring.js
- scripts
- ScoreTable.svelte
- client-static.test.js
- eslint.config.mjs
- HistoryDialog.svelte
- CLAUDE.md
- AccountPanel.svelte
- Game
- GameOver.svelte
- connection.js
- Round
- view.js
- Card
- Deck
- TeamPicker.svelte
- game.test.js
- App.svelte
- Player
- StallBanner.svelte
- @sveltejs/vite-plugin-svelte
- Motion
- svelte
- CardView.svelte
- DeckPile.svelte

## God Nodes (most connected - your core abstractions)
1. `Room` - 61 edges
2. `Technical and design decisions` - 27 edges
3. `RoomManager` - 25 edges
4. `request()` - 22 edges
5. `Accounts` - 22 edges
6. `Round` - 21 edges
7. `Player` - 20 edges
8. `Game` - 19 edges
9. `Deck` - 18 edges
10. `Card` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Motion follows a fixed rulebook` --references--> `motionScale()`  [INFERRED]
  docs/DECISIONS.md → client/src/lib/view.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Running games are saved after every change` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Accounts are optional and live in SQLite` --references--> `createServer()`  [INFERRED]
  docs/DECISIONS.md → server/index.js
- `The engine takes an injectable random source` --references--> `Deck`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Deck.js

## Import Cycles
- None detected.

## Communities (39 total, 10 thin omitted)

### Community 0 - "ref_node_assert"
Cohesion: 0.21
Nodes (5): findMove(), finishGame(), fourPlayerRoom(), seeded(), startRoom()

### Community 1 - "index.js"
Cohesion: 0.06
Nodes (27): Schema changes are numbered migrations, config, Database, MIGRATIONS, RoomStore, DECK_SIZE, EVENTS, createRoomSchema (+19 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.15
Nodes (14): code, create(), error, goal, goalOk, join(), name, playerName (+6 more)

### Community 4 - "RoomManager"
Cohesion: 0.09
Nodes (5): Abandoned games, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager, StallClock

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (37): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+29 more)

### Community 6 - "Board.svelte"
Cohesion: 0.10
Nodes (16): actionOk, captureOk, capturing, discardOk, error, handCard, me, myTurn (+8 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.06
Nodes (30): Accounts are optional and live in SQLite, Constants have one home, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Game-over is one dialog, not two, Login lockout is per username and client address, Motion follows a fixed rulebook (+22 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "constants.js"
Cohesion: 0.23
Nodes (14): DECK_STYLE, HAND_SIZE, MAX_TARGET_SCORE, MIN_TARGET_SCORE, PLAYER_COUNTS, RANK_VALUE, RANKS, SETE_BELO (+6 more)

### Community 11 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, concurrently@^10.1.0, @eslint/eslintrc@^3.3.7, @eslint/js@^10.0.1, playwright-core@^1.66.0, socket.io-client@^4.8.4, tailwindcss@^4.3.5, concurrently (+5 more)

### Community 12 - "package.json"
Cohesion: 0.22
Nodes (8): allowScripts, esbuild@0.25.12, engines, node, name, private, type, version

### Community 13 - "svelte"
Cohesion: 0.25
Nodes (8): dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.61.1, zod@^4.6.7, express, socket.io, zod

### Community 14 - "scoring.js"
Cohesion: 0.29
Nodes (7): PRIMEIRA_VALUE, SUIT, leader(), mapTeams(), primeiraTotal(), scoreRound(), c()

### Community 15 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 16 - "ScoreTable.svelte"
Cohesion: 0.40
Nodes (4): { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound

### Community 17 - "client-static.test.js"
Cohesion: 0.14
Nodes (8): LABELS, DeckStyle, deckStyle, DECK_STYLES, DEFAULT_DECK_STYLE, DIST, { server, io }, walk()

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "HistoryDialog.svelte"
Cohesion: 0.40
Nodes (3): dialog, { history, onclose }, RESULTS

### Community 21 - "AccountPanel.svelte"
Cohesion: 0.12
Nodes (16): canRegister, error, history, name, password, showHistory(), signOut(), username (+8 more)

### Community 22 - "Game"
Cohesion: 0.18
Nodes (7): Team choice and ready flags live in `Room`, The engine takes an injectable random source, Game, attributeRound(), findMove(), playEngineGame(), seeded()

### Community 23 - "GameOver.svelte"
Cohesion: 0.15
Nodes (13): canSwap, CATEGORIES, dialog, error, home(), myVote, replay(), swap (+5 more)

### Community 24 - "connection.js"
Cohesion: 0.32
Nodes (11): accountSession, applyPreferences(), chooseDeck(), login(), register(), request(), resume(), resumeAccount() (+3 more)

### Community 26 - "view.js"
Cohesion: 0.30
Nodes (9): activeDialog(), canCapture(), canDiscard(), motionScale(), prune(), selectionSum(), stallBanner(), STALL_WARNING_MS (+1 more)

### Community 27 - "Card"
Cohesion: 0.22
Nodes (4): Card, c(), scripted(), twoPlayers()

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.20
Nodes (7): error, me, outgoing, send(), setReady(), slots, { view }

### Community 30 - "game.test.js"
Cohesion: 0.31
Nodes (5): isValidCapture(), sumValues(), c(), findMove(), findMove()

### Community 31 - "App.svelte"
Cohesion: 0.25
Nodes (6): dialog, { summary, onclose }, title, dismissRoundSummary(), roomState, roundSummary

### Community 33 - "StallBanner.svelte"
Cohesion: 0.29
Nodes (5): banner, error, now, setPaused(), { view }

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `index.js`, `RoomManager`, `Escova rules and the rules as implemented`, `Game`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Running games are saved after every change`) actually correct?**
  _`RoomManager` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.060655737704918035 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `ref_node_assert`, `index.js`, `RoomManager`, `constants.js`, `Game`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **Should `Room` be split into smaller, more focused modules?**
  _Cohesion score 0.06485671191553545 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `Technical and design decisions`, `index.js`, `Room`, `ref_node_assert`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `RoomManager` be split into smaller, more focused modules?**
  _Cohesion score 0.08708708708708708 - nodes in this community are weakly interconnected._