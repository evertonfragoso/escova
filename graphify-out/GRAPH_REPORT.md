# Graph Report - escova  (2026-12-03)

## Corpus Check
- 44 files · ~13,319 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 308 nodes · 597 edges · 12 communities (11 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9f41dcf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Server and Rooms
- Player and Rules
- Game Constants
- Package Configuration
- Card and Deck Tests
- Room Game Lifecycle
- Main HTML Interface
- ESLint Configuration
- Turn Sequencing
- Playing Card Sprite Sheet
- Seven Emblem Asset
- Cleaning Brush Asset

## God Nodes (most connected - your core abstractions)
1. `Room` - 22 edges
2. `Round` - 19 edges
3. `Player` - 16 edges
4. `Card` - 15 edges
5. `Deck` - 15 edges
6. `Game` - 14 edges
7. `isValidCapture()` - 13 edges
8. `Escova online interface` - 12 edges
9. `request()` - 10 edges
10. `RoomManager` - 10 edges

## Surprising Connections (you probably didn't know these)
- `c()` --calls--> `Card`  [EXTRACTED]
  test/engine.test.js → shared/engine/Card.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/game.test.js → shared/engine/Card.js
- `c()` --calls--> `Card`  [EXTRACTED]
  test/scoring.test.js → shared/engine/Card.js
- `scripted()` --calls--> `Deck`  [EXTRACTED]
  test/engine.test.js → shared/engine/Deck.js
- `scripted()` --calls--> `Deck`  [EXTRACTED]
  test/game.test.js → shared/engine/Deck.js

## Import Cycles
- None detected.

## Communities (12 total, 1 thin omitted)

### Community 0 - "Server and Rooms"
Cohesion: 0.07
Nodes (21): config, createServer(), bindSocket(), broadcastState(), handler(), RoomManager, DECK_SIZE, EVENTS (+13 more)

### Community 1 - "Player and Rules"
Cohesion: 0.11
Nodes (21): HAND_SIZE, PLAYER_COUNTS, RANK_VALUE, RANKS, SETE_BELO, START_TABLE_SIZE, SUITS, TARGET_SCORE (+13 more)

### Community 2 - "Game Constants"
Cohesion: 0.10
Nodes (27): play(), canSwap, CATEGORIES, dialog, error, home(), myVote, replay() (+19 more)

### Community 3 - "Package Configuration"
Cohesion: 0.06
Nodes (38): allowScripts, esbuild@0.25.12, dependencies, express@^5.3.0, socket.io@^4.8.4, svelte@^5.59.2, zod@^4.6.7, devDependencies (+30 more)

### Community 4 - "Card and Deck Tests"
Cohesion: 0.11
Nodes (12): PRIMEIRA_VALUE, SUIT, Card, Deck, attributeRound(), leader(), mapTeams(), primeiraTotal() (+4 more)

### Community 5 - "Room Game Lifecycle"
Cohesion: 0.11
Nodes (6): Room, Game, fourPlayerRoom(), seeded(), playEngineGame(), seeded()

### Community 6 - "Main HTML Interface"
Cohesion: 0.15
Nodes (13): Actions section, Cards pile section, Selected cards total section, Escova online interface, Game section, GameContainer script, Lobby script, Lobby section (+5 more)

### Community 7 - "ESLint Configuration"
Cohesion: 0.15
Nodes (12): env, browser, es6, node, extends, globals, Atomics, SharedArrayBuffer (+4 more)

### Community 9 - "Playing Card Sprite Sheet"
Cohesion: 0.09
Nodes (23): captureOk, discardOk, error, handCard, me, myTurn, onTurn, round (+15 more)

### Community 10 - "Seven Emblem Asset"
Cohesion: 0.22
Nodes (7): dialog, { summary, onclose }, title, { caption, rows, teamRound = null, teamTotal }, columns, fourPlayers, showRound

### Community 11 - "Cleaning Brush Asset"
Cohesion: 0.33
Nodes (5): Development, Escova, Layout, Run it, Tests

## Knowledge Gaps
- **12 isolated node(s):** `Actions section`, `Cards pile section`, `Selected cards total section`, `Game section`, `GameContainer script` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 130 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Room` connect `Room Game Lifecycle` to `Server and Rooms`, `Player and Rules`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `Actions section`, `Cards pile section`, `Selected cards total section` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Server and Rooms` be split into smaller, more focused modules?**
  _Cohesion score 0.0673758865248227 - nodes in this community are weakly interconnected._
- **Why does `Round` connect `Turn Sequencing` to `Player and Rules`, `Room Game Lifecycle`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `Player and Rules` be split into smaller, more focused modules?**
  _Cohesion score 0.10693877551020409 - nodes in this community are weakly interconnected._
- **Why does `socket.io-client` connect `Package Configuration` to `Server and Rooms`, `Game Constants`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `Game Constants` be split into smaller, more focused modules?**
  _Cohesion score 0.10080645161290322 - nodes in this community are weakly interconnected._