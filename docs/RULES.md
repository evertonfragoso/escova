# Escova rules and the rules as implemented

Everything here is the game as it is coded. Where a rule was decided during development, the decision is noted.

## Accounts

- Accounts are optional. A guest types a name each time and has no history.
- An account is a username (3-20 letters, digits, `_` or `-`, unique ignoring case) and a password (8-128 characters). The username is the player's name in every room. A guest cannot use a registered name.
- An account holds one seat at a time. Signing in on another connection moves the seat there, so a player who dropped can rejoin from any device before the timeout.
- Every game that ends normally, every forfeited game, and every game abandoned (by the turn timeout or by a vote, see Disconnects and Leaving a game) is recorded for each seat. Guests are recorded without an account. Winning team = win, other team = loss. A forfeited game counts as a win for the team that did not give up and a loss for the team that did, and is flagged as a forfeit. An abandoned game is neither. An unfinished game removed by the grace timer is not recorded.
- Five wrong passwords for one username from one client address lock that pair for 10 minutes. The same username from another address is not locked. The count is kept in memory and resets on restart.
- An account keeps its deck style choice. It is applied when the player signs in, and a new account starts from the browser's current choice.

## Players and teams

- A game has 2 or 4 players. Never 3, never more than 4.
- Seat ids (`p1`..`p4`) follow join order. The table order is set when the game starts: A, B, A, B, using each team's members in join order, so partners sit across the table.
- On screen you always sit at the bottom of the table and the others follow clockwise: with 4 players the opponents sit left and right and your partner sits across, with 2 players the opponent sits across. This is only the view, the seat order above does not change.
- With 2 players, each player is their own team.
- In the lobby a player lands on the emptier team (A on a tie), can move to a team with a free slot, and can ask an opponent to swap teams. The asked player accepts or declines, and a declined request stays visible to the asker until dismissed.

## Turns and rounds

- Seats play in fixed order: 1, 2, 3, 4, then back to 1. Teams alternate because the seats alternate teams, so each team plays once per cycle.
- A player cannot play on another seat's turn, even a partner across the table.
- Round 1 starts at seat 1. Each later round starts one seat after the previous starter, wrapping around. A rematch resets to seat 1.
- A round is 36 plays: 40 cards, 4 on the table at the start, 3 in each hand, every hand card played once.
- A round ends on the seat before the starter.
- A new round starts right after the previous one ends, unless the game is over.

## Dealing

- The deck has 40 cards: suits clubs, diamonds, hearts and spades, ranks A, 2-7, Q, J, K. There are no 8, 9 or 10.
- Start: 4 cards on the table, 3 in each hand.
- Hands are dealt again only when every hand is empty and cards remain in the deck. Each hand gets 3 more.

## Card values

- A = 1, 2-7 are face value, Q = 8, J = 9, K = 10.

## Captures and discards

- A **capture** plays a card from hand and takes one or more table cards. The played card and the selected table cards must sum to exactly 15.
- You may select only cards that are on the table, and each at most once.
- A **discard** plays a card from hand onto the table. Selecting no table cards means discard.
- An invalid capture is rejected and nothing changes.

## Escova

- An escova is a capture that clears the whole table.
- An escova on the round's last play counts. Only a discard on the last play is not an escova.
- Each escova is 1 point.

## Leftover table cards

- At the end of a round, any cards still on the table go to the last player who captured.
- If nobody captured during the round, the table stays with no owner.

## Round scoring

Each category is worth 1 point to the team that wins it. A tie awards nothing.

- **Cards:** the team with more captured cards. More than half the deck (21 or more) guarantees it.
- **Most diamonds:** the team with more diamonds.
- **7 de ouros (sete belo):** the team holding the 7 of diamonds.
- **Primeira (highest sevens):** for each suit, take the team's best seven. Values: 7 = 21, 6 = 18, A = 16, 5 = 15, 4 = 14, 3 = 13, 2 = 12, Q, J, K = 10. A team's primeira total is the sum of its best seven in each suit. The higher total wins.
- **Escovas:** each escova is a point, always. It is not a contest.

## Player points

Team points are split among the players of the team, so the players add up to the team total. Decision made during development; see [DECISIONS.md](DECISIONS.md).

- Escovas go to the player who scored them.
- 7 de ouros goes to the player who captured it.
- Most cards goes to the team member who captured the most cards.
- Most diamonds goes to the team member who captured the most diamonds.
- Primeira goes to the team member who captured the card with the highest primeira value (a 7 beats a 6, and so on).
- Ties within a team go to the first player in seat order.

## Winning the game

- The target is chosen when the room is created: any integer 11 to 99, default 11.
- A team wins when it reaches the target with a strict lead over the other team.
- A tie at or above the target keeps the game going, round by round, until one team leads.

## Lobby

- A room is for 2 or 4 players.
- The game starts when the room is full and every player has checked ready. Changing team or swapping clears the ready flag of the players who moved.
- A room is public or private, chosen when it is created (default private). A public room is listed while it is an open lobby, and a private room is joined only with its code. A player can leave a lobby. A room with no players is removed at once, and a room nobody joins within `UNJOINED_ROOM_MS` (default 1 minute) is removed too.

## Bots

- The room creator can fill an empty slot of the waiting lobby with a bot, choosing its team and difficulty (easy, normal or hard), and can remove it again. Nobody else manages bots. Bots only exist in a lobby, and a room with only bots in it is removed.
- A bot takes a seat like any player and counts toward the room size. It is always ready, so the game starts when the room is full and every human is ready.
- A bot gets a random name from a fixed list, followed by `(Bot)`. Its hand is private like any other.
- A human can swap teams with a bot at once, without an answer. A bot never asks for a swap.
- A bot plays on the server when its turn comes, from its own hand and the cards on the table, like a human would. It never sees another hand or the deck.
- A bot is never offline: it never stalls a game, it is not asked to vote to end a game, and a game waits for no bot. While a vote to end the game is open, bots do not play.
- After a game, bots repeat the last human rematch vote, so a partner swap still needs every human to agree.
- Games with bots are recorded in the history like any other game. Bots appear as guests with no account.
- **Easy** only spots simple two-card captures (one card from the table) and still overlooks them 35% of the time, discarding instead.
- **Normal** plays greedily with a little randomness so it feels more human. It chases big piles, diamonds, the sete belo, the primeira and flashy escovas, and avoids discarding the sete belo, diamonds and high primeira cards when it can (weights and noise in DECISIONS.md).
- **Hard** uses stricter weights, protects key cards even more carefully on discards, and penalizes moves that leave a single-card escova risk or valuable cards exposed to the next player.

## Disconnects

- A player who disconnects during a game keeps their seat and hand. The game waits for them, and they can come back with their saved token.
- While the seat on turn is disconnected, nobody else can play for them.
- In a public room, if the seat on turn stays disconnected for `TURN_TIMEOUT_MS` (default 2 minutes), the game is abandoned: no result, no winner. Every disconnected seat is removed, and the players still connected return to the room's waiting lobby, which is listed again for new players.
- Private rooms never time out.
- A seat that reconnects before the timeout resumes with its hand.
- A player who disconnects in the lobby loses their seat.
- When the seat on turn of a public game is disconnected, every connected player sees a banner once 15 seconds remain.
- Any connected player can pause the countdown. The total pause time per stalled seat is capped at `TURN_PAUSE_MAX_MS` (default 5 minutes). When the cap is spent, the countdown resumes by itself and cannot be paused again for that seat.
- A player who comes back after their game ended sees a message in the lobby.

## Leaving a game

- **Forfeit.** Any seated player can give up a running game after a confirmation. The team of that seat loses at once, so in a 4-player game the partner loses too, and the other team wins. Every seat sees the game-over dialog with the winner and who gave up. Nothing can be played after that. It is recorded as a forfeit (a loss for the team that gave up, a win for the other).
- **Vote to end.** While at least one seat is offline, any connected player can propose ending the game. Every connected seat must agree: the proposer's vote counts, and the others answer yes or no. One no declines the vote and the game goes on, and anyone can dismiss the declined notice. The proposer can withdraw a pending vote. Only connected seats propose or vote, so a seat that drops mid-vote stops being needed, and a seat that comes back must answer. If everybody is back, or the game ends, the vote is dropped. A lone connected player ends the game by proposing it.
- A game ended by a vote is flagged as abandoned, with no result, like a game ended by the turn timeout. The offline seats are removed and the players still connected go back to the room's waiting lobby, which is listed again if the room is public.
- Both work in public and private rooms. The turn timeout still runs on its own in public rooms.

## After the game

- The game-over dialog shows the final scores, each player's points across the game, and the rounds.
- Each seat votes to play again. The game restarts when every seat has voted.
- Partners swap only if every seat votes to swap, and only in 4-player games. Seats 2 and 3 then trade teams, so every player gets a new partner.
- A player may leave to the lobby instead. The room then waits for new players, and a full room starts again.

## Persistence

- A game that has started, including a finished game waiting for rematch votes, is saved after every change. Lobbies are not saved.
- After a server restart every seat is offline and the disconnect rules apply from that moment: a public game is abandoned if the seat on turn stays away for `TURN_TIMEOUT_MS`, and a room nobody returns to is removed after `ROOM_GRACE_MS`.
- A seat comes back through its saved token, or by signing in to the account that holds it.

## Visibility

- Hands are private. Each seat sees only its own cards, plus everyone's card counts.
- Captured piles are public, as in real escopa, where piles are face up.
- The deck pile is visual only. The count is shown as text.
