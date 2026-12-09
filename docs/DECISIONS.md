# Technical and design decisions

Why the code is shaped the way it is. Game rules are in [RULES.md](RULES.md).

## Constants have one home

Game rules and limits live in `shared/constants.js`. Other modules import from there and never redefine a value. This file is also loaded by the browser, so it has no imports and no server-only settings.

## Server settings live in server/config.js

Settings that only the server uses, such as the port and the grace period, are in `server/config.js`. Each one can be set by an environment variable.

## Shared files are browser-safe

`shared/events.js` and `shared/constants.js` have no imports, so the browser can use them as they are. `shared/protocol.js` imports `zod`, so the browser never loads it.

## Seat ids are public, tokens are secret

Engine players use seat ids (`p1`–`p4`). Those ids appear in the game state that every seat receives.

A reconnect token is issued once, at join, and is never sent to other players. It is the only way to take a seat back. It is not the seat id, so an opponent who sees the state cannot take the seat.

## Each seat gets its own view

The server builds a separate state for each seat. A hand is included only for the seat it belongs to, so cards never leak through the socket.

## One socket per seat

A socket is bound to one seat. If the same seat reconnects on a new socket, the new socket replaces the old one. A stale socket that disconnects later does not drop the seat, because it no longer owns it.

## Room cleanup

- An empty lobby is removed as soon as it is refreshed.
- A started game with nobody connected is removed after the grace period (10 minutes by default, set in `server/config.js`).
- Any reconnect during the grace period cancels the removal.

## Payloads are validated

Every socket event is validated with `zod` before it touches the game. An invalid payload gets the ack `Invalid payload`, and the game state is unchanged.

## The engine takes an injectable random source

`Deck` and `Game` take an `rng` function. Tests pass a seeded generator, so a game can be replayed exactly.

## Game-over is one dialog, not two

When the game ends, the final round's summary is not stored as a round dialog. The game-over dialog replaces it, so the round dialog never shows after the game dialog.

## Dialogs use the native `<dialog>` element

`showModal()` gives a backdrop, focus trapping, and Escape to close, with no custom code. The game-over dialog ignores Escape, so each player has to choose. Tailwind's preflight zeroes margins, so the dialog sets `margin: auto` to stay centred.

## Selectable cards are buttons

A card you can play is a real `<button>`, which handles Space and Enter natively. Cards you cannot play are labelled images. A custom keydown handler would fight the browser and double-fire.

## Server data is never parsed as HTML

Components render server data with text bindings only. There is no `innerHTML` and no `{@html}`, and a test checks for both.

## Svelte prop names must not clash with runes

A prop named `state` clashed with the `$state` rune and crashed the lobby. Props are named `view`.

## The sum includes the hand card

The live sum adds the played hand card to the selected table cards, because a capture is the played card plus the table cards.

## Public rooms are pushed through a lobby channel

Idle sockets sit in a `lobby:public` channel. `RoomManager.refresh` already runs on every join, leave and disconnect, so it is the single place that publishes the list. There is no polling and no extra client event.

## Deck style is a client preference

It lives in localStorage, per browser, and never touches the server. The CSS describes each sheet's grid, one cell's aspect ratio and row/column maps, and uses percentages, so the sheet's pixel size is irrelevant.

## Abandoned games

Continuing with one fewer player is not possible, because the leaver's hand and captures vanish and a 4-player game becomes 2 v 1. The timer lives in `RoomManager` next to the room-cleanup timer. `watch` runs after every play, because the turn can land on a seat that already dropped.

The countdown is server-authoritative. The state carries `remainingMs` and clients count down from when it arrived, so there is no per-second traffic. `StallClock` owns the timing so it can be tested alone. The pause budget is per stall so toggling can't freeze a game forever.

## Team choice and ready flags live in `Room`

The ready flags and swap requests are lobby-only state in `Room` and are cleared when the game starts. The engine does not know about them. `Game` still derives teams from seat order, so `Room` orders the players by team before it creates the game.

## Tests

- Unit tests run on Node's test runner and need no browser.
- The browser tests are opt-in, because they need a Chromium binary. Set `CHROME_PATH`.
- `npm test` runs `vite build` first, because the static tests read the built output.
