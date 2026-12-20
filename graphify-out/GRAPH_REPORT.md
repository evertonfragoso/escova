# Graph Report - escova  (2026-12-21)

## Corpus Check
- 71 files · ~31,597 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 643 nodes · 1212 edges · 30 communities (24 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `715a0c5b`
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
- DeckStyle
- eslint.config.mjs
- DeckPicker.svelte
- CLAUDE.md
- AccountPanel.svelte
- Game
- GameOver.svelte
- connection.js
- Round
- TeamPicker.svelte
- @sveltejs/vite-plugin-svelte

## God Nodes (most connected - your core abstractions)
1. `Room` - 61 edges
2. `Technical and design decisions` - 31 edges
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
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Accounts are optional and live in SQLite` --references--> `createServer()`  [INFERRED]
  docs/DECISIONS.md → server/index.js
- `Running games are saved after every change` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js

## Import Cycles
- None detected.

## Communities (30 total, 6 thin omitted)

### Community 0 - "e2e.browser.test.js"
Cohesion: 0.15
Nodes (10): Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), signIn(), handler(), myTurnLabel() (+2 more)

### Community 1 - "index.js"
Cohesion: 0.06
Nodes (31): Schema changes are numbered migrations, config, Database, MIGRATIONS, RoomStore, DECK_SIZE, DEFAULT_DECK_STYLE, EVENTS (+23 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.12
Nodes (17): code, copied, create(), error, goal, goalNumber, goalOk, join() (+9 more)

### Community 3 - "Room"
Cohesion: 0.07
Nodes (3): Room, fourPlayerRoom(), seeded()

### Community 4 - "RoomManager"
Cohesion: 0.08
Nodes (5): Abandoned games, Public rooms are pushed through a lobby channel, Running games are saved after every change, RoomManager, StallClock

### Community 5 - "Escova rules and the rules as implemented"
Cohesion: 0.05
Nodes (37): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+29 more)

### Community 6 - "Board.svelte"
Cohesion: 0.05
Nodes (37): actionOk, captureOk, capturing, discardOk, error, handCard, me, myTurn (+29 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.08
Nodes (24): Account and preferences live in the slide-in menu, Constants have one home, Custom select, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Every overlay is one `Modal`, Game-over is one dialog, not two (+16 more)

### Community 9 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 10 - "constants.js"
Cohesion: 0.06
Nodes (37): DECK_STYLE, HAND_SIZE, MAX_TARGET_SCORE, MIN_TARGET_SCORE, PLAYER_COUNTS, PRIMEIRA_VALUE, RANK_VALUE, RANKS (+29 more)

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
Cohesion: 0.11
Nodes (12): { history, onclose }, open, RESULTS, dialog, { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children }, open, { summary, onclose }, title (+4 more)

### Community 18 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 19 - "DeckPicker.svelte"
Cohesion: 0.24
Nodes (6): LABELS, options, { open = $bindable(false), inRoom = false }, chooseDeck(), deckStyle, DECK_STYLES

### Community 21 - "AccountPanel.svelte"
Cohesion: 0.11
Nodes (17): canRegister, error, history, name, password, showHistory(), signOut(), username (+9 more)

### Community 22 - "Game"
Cohesion: 0.18
Nodes (7): Team choice and ready flags live in `Room`, The engine takes an injectable random source, Game, attributeRound(), findMove(), playEngineGame(), seeded()

### Community 23 - "GameOver.svelte"
Cohesion: 0.17
Nodes (12): canSwap, CATEGORIES, error, home(), myVote, replay(), swap, totals (+4 more)

### Community 24 - "connection.js"
Cohesion: 0.27
Nodes (8): menuOpen, accountSession, dismissRoundSummary(), resume(), resumeAll(), roomState, roundSummary, socket

### Community 29 - "TeamPicker.svelte"
Cohesion: 0.17
Nodes (13): error, me, outgoing, send(), setReady(), slots, { view }, applyPreferences() (+5 more)

### Community 34 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `e2e.browser.test.js`, `index.js`, `RoomManager`, `Escova rules and the rules as implemented`, `Game`?**
  _High betweenness centrality (0.178) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Running games are saved after every change`) actually correct?**
  _`RoomManager` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `e2e.browser.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.14705882352941177 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `index.js`, `RoomManager`, `constants.js`, `Game`, `.snapshot`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05547785547785548 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `e2e.browser.test.js`, `index.js`, `constants.js`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.11578947368421053 - nodes in this community are weakly interconnected._