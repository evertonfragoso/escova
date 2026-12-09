# Graph Report - escova  (2026-12-09)

## Corpus Check
- 55 files · ~20,236 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 442 nodes · 819 edges · 18 communities (16 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98c31ec2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.js
- constants.js
- Lobby.svelte
- devDependencies
- full-game.test.js
- Room
- Escova online interface
- scripts
- RoomManager
- Board.svelte
- client-static.test.js
- Technical and design decisions
- CLAUDE.md
- Technical and design decisions
- package.json
- svelte
- eslint.config.mjs
- @eslint/eslintrc@^3.3.7

## God Nodes (most connected - your core abstractions)
1. `Room` - 37 edges
2. `Technical and design decisions` - 20 edges
3. `RoomManager` - 19 edges
4. `Round` - 19 edges
5. `Deck` - 16 edges
6. `Player` - 16 edges
7. `Escova rules and the rules as implemented` - 15 edges
8. `Game` - 15 edges
9. `StallClock` - 14 edges
10. `Escova: project handoff` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Abandoned games` --references--> `RoomManager`  [INFERRED]
  docs/DECISIONS.md → server/RoomManager.js
- `Abandoned games` --references--> `StallClock`  [INFERRED]
  docs/DECISIONS.md → server/StallClock.js
- `The engine takes an injectable random source` --references--> `Deck`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Deck.js
- `The engine takes an injectable random source` --references--> `Game`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Game.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/engine.test.js → shared/engine/Card.js

## Import Cycles
- None detected.

## Communities (18 total, 2 thin omitted)

### Community 0 - "index.js"
Cohesion: 0.07
Nodes (24): config, createServer(), bindSocket(), broadcastState(), handler(), DECK_SIZE, MAX_TARGET_SCORE, MIN_TARGET_SCORE (+16 more)

### Community 1 - "constants.js"
Cohesion: 0.15
Nodes (17): { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound, DECK_STYLE, PRIMEIRA_VALUE, RANK_VALUE, RANKS (+9 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.08
Nodes (35): canSwap, CATEGORIES, dialog, error, home(), myVote, replay(), swap (+27 more)

### Community 3 - "devDependencies"
Cohesion: 0.16
Nodes (13): devDependencies, concurrently@^9.2.5, playwright-core@^1.65.1, @sveltejs/vite-plugin-svelte@^5.1.1, tailwindcss@^4.3.5, @tailwindcss/vite@^4.3.5, vite@^6.4.6, concurrently (+5 more)

### Community 4 - "full-game.test.js"
Cohesion: 0.06
Nodes (24): The engine takes an injectable random source, HAND_SIZE, START_TABLE_SIZE, Card, Deck, Game, Player, Round (+16 more)

### Community 5 - "Room"
Cohesion: 0.09
Nodes (3): Room, fourPlayerRoom(), seeded()

### Community 6 - "Escova online interface"
Cohesion: 0.15
Nodes (13): Actions section, Cards pile section, Selected cards total section, Escova online interface, Game section, GameContainer script, Lobby script, Lobby section (+5 more)

### Community 7 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 8 - "RoomManager"
Cohesion: 0.12
Nodes (3): Abandoned games, RoomManager, StallClock

### Community 9 - "Board.svelte"
Cohesion: 0.07
Nodes (31): captureOk, discardOk, error, handCard, me, myTurn, onTurn, play() (+23 more)

### Community 10 - "client-static.test.js"
Cohesion: 0.12
Nodes (8): LABELS, DeckStyle, deckStyle, DECK_STYLES, DEFAULT_DECK_STYLE, DIST, { server, io }, walk()

### Community 11 - "Technical and design decisions"
Cohesion: 0.06
Nodes (35): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+27 more)

### Community 13 - "Technical and design decisions"
Cohesion: 0.11
Nodes (18): Constants have one home, Deck style is a client preference, Dialogs use the native `<dialog>` element, Each seat gets its own view, Game-over is one dialog, not two, One socket per seat, Payloads are validated, Public rooms are pushed through a lobby channel (+10 more)

### Community 14 - "package.json"
Cohesion: 0.15
Nodes (12): allowScripts, esbuild@0.25.12, @eslint/js@^10.0.1, socket.io-client@^4.8.4, engines, node, name, private (+4 more)

### Community 15 - "svelte"
Cohesion: 0.18
Nodes (9): dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.59.2, zod@^4.6.7, express, socket.io, svelte (+1 more)

### Community 16 - "eslint.config.mjs"
Cohesion: 0.25
Nodes (6): eslint-plugin-svelte@^3.24.1, globals@^17.15.0, neostandard@^0.14.1, eslint-plugin-svelte, globals, neostandard

## Knowledge Gaps
- **12 isolated node(s):** `Actions section`, `Cards pile section`, `Selected cards total section`, `Game section`, `GameContainer script` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 198 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `RoomManager`, `Technical and design decisions`, `full-game.test.js`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **What connects `Actions section`, `Cards pile section`, `Selected cards total section` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07400555041628122 - nodes in this community are weakly interconnected._
- **Why does `RoomManager` connect `RoomManager` to `index.js`, `Room`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.07682926829268293 - nodes in this community are weakly interconnected._
- **Why does `Room` connect `Room` to `index.js`, `full-game.test.js`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Should `full-game.test.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05738615327656423 - nodes in this community are weakly interconnected._