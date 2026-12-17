# Graph Report - escova  (2026-12-17)

## Corpus Check
- 66 files · ~27,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 614 nodes · 1163 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eebbd489`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AccountPanel.svelte
- Accounts
- GameOver.svelte
- devDependencies
- DeckStyle
- Room
- Escova online interface
- scripts
- Technical and design decisions
- Board.svelte
- e2e.browser.test.js
- Technical and design decisions
- CLAUDE.md
- index.js
- package.json
- svelte
- eslint.config.mjs
- steps
- constants.js
- Lobby.svelte
- TeamPicker.svelte
- Round
- deckStyle.js
- @sveltejs/vite-plugin-svelte
- HistoryDialog.svelte
- ScoreTable.svelte

## God Nodes (most connected - your core abstractions)
1. `Room` - 61 edges
2. `Technical and design decisions` - 26 edges
3. `RoomManager` - 25 edges
4. `request()` - 22 edges
5. `Accounts` - 22 edges
6. `Round` - 21 edges
7. `Player` - 20 edges
8. `Game` - 19 edges
9. `Deck` - 18 edges
10. `Card` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Schema changes are numbered migrations` --references--> `Database`  [INFERRED]
  docs/DECISIONS.md → server/Database.js
- `Team choice and ready flags live in `Room`` --references--> `Room`  [INFERRED]
  docs/DECISIONS.md → server/Room.js
- `Running games are saved after every change` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Accounts are optional and live in SQLite` --references--> `createServer()`  [INFERRED]
  docs/DECISIONS.md → server/index.js
- `The engine takes an injectable random source` --references--> `Game`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Game.js

## Import Cycles
- None detected.

## Communities (26 total, 4 thin omitted)

### Community 0 - "AccountPanel.svelte"
Cohesion: 0.12
Nodes (16): canRegister, error, history, name, password, showHistory(), signOut(), username (+8 more)

### Community 2 - "GameOver.svelte"
Cohesion: 0.15
Nodes (13): canSwap, CATEGORIES, dialog, error, home(), myVote, replay(), swap (+5 more)

### Community 3 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, concurrently@^10.1.0, @eslint/eslintrc@^3.3.7, @eslint/js@^10.0.1, playwright-core@^1.66.0, socket.io-client@^4.8.4, tailwindcss@^4.3.5, concurrently (+5 more)

### Community 6 - "Escova online interface"
Cohesion: 0.15
Nodes (13): Actions section, Cards pile section, Selected cards total section, Escova online interface, Game section, GameContainer script, Lobby script, Lobby section (+5 more)

### Community 7 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 8 - "Technical and design decisions"
Cohesion: 0.05
Nodes (24): Abandoned games, Constants have one home, Deck style is a client preference, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Game-over is one dialog, not two, One socket per seat (+16 more)

### Community 9 - "Board.svelte"
Cohesion: 0.06
Nodes (30): captureOk, discardOk, error, handCard, me, myTurn, onTurn, play() (+22 more)

### Community 10 - "e2e.browser.test.js"
Cohesion: 0.15
Nodes (10): Accounts are optional and live in SQLite, createServer(), assertOutsideRoom(), bindSocket(), broadcastState(), signIn(), handler(), myTurnLabel() (+2 more)

### Community 11 - "Technical and design decisions"
Cohesion: 0.05
Nodes (37): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+29 more)

### Community 13 - "index.js"
Cohesion: 0.06
Nodes (30): Schema changes are numbered migrations, config, Database, MIGRATIONS, RoomStore, DECK_SIZE, DEFAULT_DECK_STYLE, EVENTS (+22 more)

### Community 14 - "package.json"
Cohesion: 0.22
Nodes (8): allowScripts, esbuild@0.25.12, engines, node, name, private, type, version

### Community 15 - "svelte"
Cohesion: 0.25
Nodes (8): dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.61.1, zod@^4.6.7, express, socket.io, zod

### Community 16 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.2, eslint-plugin-svelte, globals, neostandard

### Community 17 - "steps"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, CHROME_PATH, jobs, lint-and-test, name, runs-on (+18 more)

### Community 18 - "constants.js"
Cohesion: 0.05
Nodes (43): The engine takes an injectable random source, DECK_STYLE, HAND_SIZE, MAX_TARGET_SCORE, MIN_TARGET_SCORE, PLAYER_COUNTS, PRIMEIRA_VALUE, RANK_VALUE (+35 more)

### Community 20 - "Lobby.svelte"
Cohesion: 0.15
Nodes (14): code, create(), error, goal, goalOk, join(), name, playerName (+6 more)

### Community 21 - "TeamPicker.svelte"
Cohesion: 0.15
Nodes (15): error, me, outgoing, send(), setReady(), slots, { view }, applyPreferences() (+7 more)

### Community 22 - "Round"
Cohesion: 0.10
Nodes (6): Team choice and ready flags live in `Room`, Game, Round, findMove(), playEngineGame(), seeded()

### Community 23 - "deckStyle.js"
Cohesion: 0.19
Nodes (10): LABELS, accountSession, chooseDeck(), dismissRoundSummary(), roomState, roundSummary, socket, deckStyle (+2 more)

### Community 27 - "@sveltejs/vite-plugin-svelte"
Cohesion: 0.29
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, @tailwindcss/vite@^4.3.5, vite@^8.4.4, @sveltejs/vite-plugin-svelte, @tailwindcss/vite, vite

### Community 29 - "HistoryDialog.svelte"
Cohesion: 0.40
Nodes (3): dialog, { history, onclose }, RESULTS

### Community 30 - "ScoreTable.svelte"
Cohesion: 0.22
Nodes (7): dialog, { summary, onclose }, title, { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound

## Knowledge Gaps
- **12 isolated node(s):** `Actions section`, `Cards pile section`, `Selected cards total section`, `Game section`, `GameContainer script` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 261 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `e2e.browser.test.js`, `Technical and design decisions`, `index.js`, `constants.js`, `Round`?**
  _High betweenness centrality (0.169) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `RoomManager` (e.g. with `Abandoned games` and `Running games are saved after every change`) actually correct?**
  _`RoomManager` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Actions section`, `Cards pile section`, `Selected cards total section` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AccountPanel.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.12418300653594772 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `Technical and design decisions`, `constants.js`, `index.js`, `Round`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Should `Room` be split into smaller, more focused modules?**
  _Cohesion score 0.06938775510204082 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `Technical and design decisions` to `constants.js`, `Room`, `e2e.browser.test.js`, `index.js`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._