# Graph Report - escova  (2026-12-08)

## Corpus Check
- 49 files · ~17,009 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 382 nodes · 703 edges · 14 communities (12 shown, 2 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6a15762e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.js
- constants.js
- Lobby.svelte
- package.json
- constants.js
- Room
- Escova online interface
- scripts
- Round
- Board.svelte
- ScoreTable.svelte
- Technical and design decisions
- CLAUDE.md
- Technical and design decisions

## God Nodes (most connected - your core abstractions)
1. `Room` - 28 edges
2. `Round` - 19 edges
3. `Technical and design decisions` - 18 edges
4. `Deck` - 16 edges
5. `Player` - 16 edges
6. `Escova rules and the rules as implemented` - 15 edges
7. `Game` - 15 edges
8. `Card` - 14 edges
9. `Escova: project handoff` - 14 edges
10. `isValidCapture()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `The engine takes an injectable random source` --references--> `Game`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Game.js
- `The engine takes an injectable random source` --references--> `Deck`  [INFERRED]
  docs/DECISIONS.md → shared/engine/Deck.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/engine.test.js → shared/engine/Card.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/game.test.js → shared/engine/Card.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/scoring.test.js → shared/engine/Card.js

## Import Cycles
- None detected.

## Communities (14 total, 2 thin omitted)

### Community 0 - "index.js"
Cohesion: 0.08
Nodes (16): config, createServer(), bindSocket(), broadcastState(), handler(), joinRoomSchema, reconnectSchema, rematchSchema (+8 more)

### Community 1 - "constants.js"
Cohesion: 0.09
Nodes (17): The engine takes an injectable random source, PRIMEIRA_VALUE, RANK_VALUE, RANKS, SETE_BELO, SUIT, SUITS, Card (+9 more)

### Community 2 - "Lobby.svelte"
Cohesion: 0.09
Nodes (33): play(), canSwap, CATEGORIES, dialog, error, home(), myVote, replay() (+25 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (42): allowScripts, esbuild@0.25.12, dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.59.2, zod@^4.6.7, devDependencies (+34 more)

### Community 4 - "constants.js"
Cohesion: 0.10
Nodes (24): DECK_SIZE, HAND_SIZE, MAX_TARGET_SCORE, MIN_TARGET_SCORE, PLAYER_COUNTS, START_TABLE_SIZE, TARGET_SCORE, TEAMS (+16 more)

### Community 5 - "Room"
Cohesion: 0.09
Nodes (6): Room, Game, fourPlayerRoom(), seeded(), playEngineGame(), seeded()

### Community 6 - "Escova online interface"
Cohesion: 0.15
Nodes (13): Actions section, Cards pile section, Selected cards total section, Escova online interface, Game section, GameContainer script, Lobby script, Lobby section (+5 more)

### Community 7 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, lint:fix, pretest, pretest:e2e, start (+2 more)

### Community 9 - "Board.svelte"
Cohesion: 0.08
Nodes (23): captureOk, discardOk, error, handCard, me, myTurn, onTurn, round (+15 more)

### Community 10 - "ScoreTable.svelte"
Cohesion: 0.22
Nodes (7): dialog, { summary, onclose }, title, { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound

### Community 11 - "Technical and design decisions"
Cohesion: 0.05
Nodes (35): Conventions, Decisions made with the owner, Escova: project handoff, Files you should not change without reading the docs, History of notable decisions, Known limits, Layout, Open items (+27 more)

### Community 13 - "Technical and design decisions"
Cohesion: 0.09
Nodes (18): Constants have one home, Dialogs use the native `<dialog>` element, Each seat gets its own view, Game-over is one dialog, not two, One socket per seat, Payloads are validated, Public rooms are pushed through a lobby channel, Room cleanup (+10 more)

## Knowledge Gaps
- **12 isolated node(s):** `Actions section`, `Cards pile section`, `Selected cards total section`, `Game section`, `GameContainer script` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 175 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Technical and design decisions` connect `Technical and design decisions` to `constants.js`, `Technical and design decisions`?**
  _High betweenness centrality (0.244) - this node is a cross-community bridge._
- **What connects `Actions section`, `Cards pile section`, `Selected cards total section` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07899159663865546 - nodes in this community are weakly interconnected._
- **Why does `The engine takes an injectable random source` connect `constants.js` to `Room`, `Technical and design decisions`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **Should `constants.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Room` to `constants.js`, `constants.js`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `Lobby.svelte` be split into smaller, more focused modules?**
  _Cohesion score 0.08771929824561403 - nodes in this community are weakly interconnected._