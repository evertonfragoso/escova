<script>
  import { EVENTS } from '../../../shared/events.js'
  import { TEAMS } from '../../../shared/constants.js'
  import { request, leaveRoom } from '../lib/connection.js'
  import Modal from './Modal.svelte'
  import ScoreTable from './ScoreTable.svelte'

  let { view } = $props()

  let swap = $state(false)
  let error = $state('')

  const canSwap = $derived(view.capacity === 4)
  const myVote = $derived(view.rematch.votes[view.you])
  const waitingFor = $derived(view.players.filter(p => !(p.id in view.rematch.votes)).map(p => p.name))

  // See docs/RULES.md#after-the-game
  const CATEGORIES = ['escovas', 'seteBelo', 'primeira', 'diamonds', 'cards']
  const totals = $derived(view.players.map(p => {
    const perRound = view.history.map(round => round.players.find(x => x.id === p.id))
    const row = { id: p.id, name: p.name, team: p.team, total: perRound.reduce((n, r) => n + r.points, 0) }
    for (const key of CATEGORIES) row[key] = perRound.reduce((n, r) => n + r[key], 0)
    return row
  }))

  async function replay () {
    const res = await request(EVENTS.ROOM_REMATCH, { swapPartners: canSwap && swap })
    if (!res.ok) error = res.error
  }

  async function home () {
    const res = await leaveRoom()
    if (!res.ok) error = res.error
  }
</script>

<!-- Escape does not dismiss this dialog. See docs/DECISIONS.md#dialogs-use-the-native-dialog-element -->
<Modal labelledby="game-over-title" dismissable={false}>
  <h2 id="game-over-title" class="animate-reveal! font-display">
    {view.winner ? `Equipe ${view.winner} venceu o jogo!` : 'Fim de jogo'}
  </h2>

  <p>Placar final (meta {view.targetScore}): {TEAMS.map(t => `${t} ${view.scores[t]}`).join(' · ')}</p>

  {#if view.forfeit}
    <p>{view.players.find(p => p.id === view.forfeit.seatId)?.name} desistiu: a Equipe {view.forfeit.team} perdeu o jogo.</p>
  {/if}

  <ScoreTable caption="Pontuação individual do jogo" rows={totals} teamTotal={view.scores} />

  {#if view.history.length}
    <div>
      <h3 class="mb-1">Rodadas</h3>
      <ol class="list-decimal pl-5 text-sm">
        {#each view.history as round, i (i)}
          <li>Rodada {i + 1}: A {round.points.A} · B {round.points.B}</li>
        {/each}
      </ol>
    </div>
  {/if}

  {#if myVote === undefined}
    {#if canSwap}
      <label class="flex items-center gap-2 text-sm">
        <input type="checkbox" bind:checked={swap} class="switch" />
        Trocar parceiros (vale só se todos marcarem)
      </label>
    {/if}
    <div class="flex flex-wrap gap-2 mt-3 justify-center">
      <button type="button" class="btn btn-primary" onclick={replay}>Jogar novamente</button>
      <button type="button" class="btn" onclick={home}>Voltar ao início</button>
    </div>
  {:else}
    <p role="status">Você já escolheu. Aguardando: {waitingFor.join(', ') || 'ninguém'}</p>
    <div><button type="button" class="btn" onclick={home}>Voltar ao início</button></div>
  {/if}

  <p class="error" role="alert">{error}</p>
</Modal>
