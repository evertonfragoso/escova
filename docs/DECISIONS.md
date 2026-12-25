# Technical and design decisions

Why the code is shaped the way it is. Game rules are in [RULES.md](RULES.md).

## Constants have one home

Game rules and limits live in `shared/constants.js`. Other modules import from there and never redefine a value. This file is also loaded by the browser, so it has no imports and no server-only settings.

## Server settings live in server/config.js

Settings that only the server uses, such as the port and the grace period, are in `server/config.js`. Each one can be set by an environment variable.

## Shared files are browser-safe

`shared/events.js` and `shared/constants.js` have no imports, so the browser can use them as they are. `shared/protocol.js` imports `zod`, so the browser never loads it.

## Seat ids are public, tokens are secret

Engine players use seat ids (`p1`-`p4`). Those ids appear in the game state that every seat receives.

A reconnect token is issued once, at join, and is never sent to other players. It is the only way to take a seat back. It is not the seat id, so an opponent who sees the state cannot take the seat.

## Each seat gets its own view

The server builds a separate state for each seat. A hand is included only for the seat it belongs to, so cards never leak through the socket.

## One socket per seat

A socket is bound to one seat. If the same seat reconnects on a new socket, the new socket replaces the old one. A stale socket that disconnects later does not drop the seat, because it no longer owns it.

## Room cleanup

- An empty lobby is removed as soon as it is refreshed.
- A room that was created but never joined is removed after `UNJOINED_ROOM_MS` (1 minute by default). Creating and joining are two separate requests, so a failed join would otherwise leave an empty room in memory forever.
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

## Every overlay is one `Modal`

`Modal.svelte` wraps the native `<dialog>` for the centred boxes (round over, game over, history) and for the right-hand menu drawer (`drawer` prop). Open and close animations are Tailwind variants (`open:`, `starting:`, `transition-discrete`), so there is no dialog CSS. Display utilities such as `flex` sit behind `open:`, otherwise a closed dialog would be visible. The `onclose` callback runs after the 150 ms exit, so the parent can unmount without cutting the animation. Escape can be disabled (`dismissable={false}`, used by game over).

## Account and preferences live in the slide-in menu

The hamburger button in the header opens `Menu.svelte`: account (sign in, history, sign out) and preferences (card deck). While seated in a room the account section only says to leave first, because the server refuses account changes inside a room.

## Custom select

`Select.svelte` replaces the native `<select>`, which cannot be styled or animated. It follows the select-only combobox pattern (button with `role=combobox`, `aria-activedescendant`, arrow keys, Home/End, Enter/Space, Escape, Tab). Escape is only consumed while the list is open, so a closed select does not trap a surrounding dialog.

## Styling is Tailwind first

Colours, easing, fonts and animations are theme tokens in `@theme static` (`text-gold`, `ease-enter`, `font-display`, `animate-rise`). Components use utility classes in the markup. Repeated markup becomes a Svelte component (`Modal`, `Select`, `TextField`), not a CSS class. Custom CSS stays only where Tailwind has no answer: the card sprite sheets and their per-deck variables, `@keyframes`, the felt surface gradients and the global reduced-motion rule. Older rules (`.btn`, `.panel`, `.felt`, seat and action-bar classes) still use `@apply` and are migrated when their component is next reworked.

## The table is one piece

The board is a single table: a wooden rim, one piece of felt, the seats on its edge, the house (deck and table cards) as a soft inset in the middle and the player's hand in a darker tray with a curved gold edge. The division is a shade and a hairline, not a separate box. `seatsAround` in `lib/view.js` puts you at the bottom and the others clockwise, so the partner sits across in 4 players. The seats are one `<ol>` with `display: contents`, so each chair is a grid item of the felt. On a phone the opponents share one row above the table. The 3x4 grid places every item explicitly (`col-start`, `row-start`), because auto-placement pushed items into extra columns. The felt is `isolate`d and its vignette overlay sits at `-z-10`: a positioned overlay would paint over the cards, and a card that gets a `translate` (hover, selection) or an opacity transition would jump above it, which showed as a grey-to-white flash.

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

It lives in localStorage, per browser. Signed-in players also keep it in `accounts.preferences`, which wins over the browser's choice on sign-in. A new account inherits the browser's choice. The CSS describes each sheet's grid, one cell's aspect ratio and row/column maps, and uses percentages, so the sheet's pixel size is irrelevant.

## Abandoned games

Continuing with one fewer player is not possible, because the leaver's hand and captures vanish and a 4-player game becomes 2 v 1. The timer lives in `RoomManager` next to the room-cleanup timer. `watch` runs after every play, because the turn can land on a seat that already dropped.

The countdown is server-authoritative. The state carries `remainingMs` and clients count down from when it arrived, so there is no per-second traffic. `StallClock` owns the timing so it can be tested alone. The pause budget is per stall so toggling can't freeze a game forever.

## Team choice and ready flags live in `Room`

The ready flags and swap requests are lobby-only state in `Room` and are cleared when the game starts. The engine does not know about them. `Game` still derives teams from seat order, so `Room` orders the players by team before it creates the game.

## Accounts are optional and live in SQLite

Friends play with a code, so nobody is forced to sign up. `node:sqlite` needs no dependency. `createServer()` defaults to an in-memory DB, and `server/index.js` passes the file (`DB_FILE`). A DB failure is logged and never stops a game.

## Passwords use scrypt, sessions are hashed tokens

Built-in `crypto`, random salt, timing-safe compare. Session tokens are 32 random bytes, stored as SHA-256, valid 90 days.

## Login lockout is per username and client address

Five failures lock one username from one `socket.handshake.address` for 10 minutes. Keying by username alone would let anyone lock another player out. The counts live in memory, and expired entries are dropped on the next failure. Behind a reverse proxy the address is the proxy's, so reading the real client address is a deploy decision (see the open items in [PROJECT.md](PROJECT.md)).

## Running games are saved after every change

One JSON snapshot per started room in `live_rooms`. The engine state is small, so there's no replay log. `RoomManager` saves after every change, and a save failure never stops a game. A snapshot that fails to load is dropped, so one bad row can't keep the server from starting.

## Schema changes are numbered migrations

`Database` applies the entries of `MIGRATIONS` above `PRAGMA user_version`. Never edit a shipped entry, add a new one.

## Motion follows a fixed rulebook

The owner's UI/UX rules apply where the case comes up, not everywhere. What was built and why:

- Cards are one element that moves. `lib/motion.js` wraps Svelte's `crossfade` so a played card flies from hand to table on an arc instead of being swapped. A card with no sender (opponent plays, deals) drops in from above.
- Every motion is 300 ms or less (Doherty). Exits are 70% of the entrance. Easing is in-out on screen, ease-out entering, ease-in leaving. Nothing bounces.
- The more a player plays, the shorter the motion (`motionScale` in `lib/view.js`, floor 50%). Reduced-motion turns flights off and CSS animations to near zero.
- Captured cards fly to the capturer. Each seat keeps a small pile (`Seat.svelte`) with one receiving element per captured card, matched to the table or hand card by card id. Every receiver stays mounted and fully opaque, because the flight measures the node it lands on. The leftover table cards at the end of a round fly to the last capturer the same way. An opponent's played card has no sender, so it drops in at the pile.
- A card on its way out is `inert`, so a click cannot land on a card that is already leaving. Entering cards clear `inert`, since a card id can return before its prior outro ends.
- One action button (Descartar or Capturar) instead of two (Hick). It is big and sticky under the hand (Fitts).
- Dialogs open in 250 ms from scale 0.95 and close in 150 ms. Their contents settle after the box (stagger), the title is revealed by a mask, table rows stagger.
- Success is a single pulse (sum reaching 15, scores, captured counts, badges). The sum icon crossfades with scale and blur.
- Stage the focus: the seat on turn is lit, the others step back; with a hand card picked the rest of the hand dims.
- The sum only turns red above 15. Red while still adding cards was punishing.
- Toggle knob squashes while pressed (`.switch`).
- Not used, no case yet: rubber band (no drag or scroll physics), animated dropdown (the deck picker is a native select).

## Forfeit and the vote to end are separate paths

A forfeit is one seat's own decision, so it ends the game at once with a winner. The vote to end is for a game that an offline seat is holding up, so it has no winner and reuses the abandon path the turn timeout already had (`Room.abandon`, now allowed whenever a seat is offline). The vote lives in `Room` and is not saved: after a restart every seat is offline and the poll would be stale anyway. `RoomManager` re-checks the vote on every `refresh` (connect, disconnect, leave), so a vote that becomes unanimous because an undecided seat dropped completes by itself. The socket payload `ROOM_ABANDONED` carries a `reason` (`timeout` or `vote`) so the notice can say which.

## Bots are seats that play on the server

A bot is a `Player` subclass (`server/bots/Bot.js`) that sits in `room.players` like a human, so the engine, the views and the scoring need no special case. It only differs in `isBot` and `difficulty`, which the public view shows, and in having no socket and no token: `Room.isConnected` answers true for it, which keeps it out of the stall timer and the vote to end the game.

The strategy is the class: `EasyBot`, `NormalBot` and `HardBot` implement `chooseMove(table)`. `Bot.legalMoves` lists every move the engine accepts, so a bot cannot send an illegal one. The random source is injectable, so tests are repeatable. `createBot` maps a difficulty to its class, and `Room.restore` rebuilds bots with it.

Bots play on the server, never in a browser: the server is the authority and a client would have to be trusted with the bot's hand. `playBotTurns` in `server/index.js` runs after every event that can pass the turn to a bot, and stops while a vote to end the game is open.

Easy only looks at single-card-pair captures (`tableCardIds.length === 1`) and skips them 35% of the time in favor of a random discard (falling back to any legal move if no discard exists).

Normal scores a discard as `-0.15` times its primeira value, minus 6 for diamonds and minus 40 for the sete belo. It scores a capture as `0.7` per card, plus 5 per diamond, plus `0.1` times the primeira value of each card, plus 18 for an escova, plus 100 when it takes the sete belo, then adds uniform noise in `[-1.5, +1.5]` so it feels a bit playful and less robotic.

Hard overrides both methods with stricter weights: discards are `-0.25` times primeira value, minus 10 for diamonds and minus 100 for the sete belo; captures are `0.8` per card, plus 6 per diamond, plus `0.15` times primeira value, plus 22 for an escova, plus 100 for the sete belo. It then subtracts `tableThreat(remaining)`: a `+16` penalty when the remaining table sum is 5..14 (single-card escova risk), plus `+14` if the sete belo is left in that table, plus `0.35` times the best subset value (`0.5` per card, `18` for sete belo, `2.5` for diamonds, `0.05` times primeira value) exposed to each possible opponent card value from 1 to 10.

## Tests

- Unit tests run on Node's test runner and need no browser.
- The browser tests are opt-in, because they need a Chromium binary. Set `CHROME_PATH`.
- `npm test` runs `vite build` first, because the static tests read the built output.
