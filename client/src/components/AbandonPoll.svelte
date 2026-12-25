<script>
  import { EVENTS } from '../../../shared/events.js'
  import { request } from '../lib/connection.js'

  // Offline seats hold the game up, so the connected seats may vote to end it. Every one of them must agree.
  // See docs/RULES.md#leaving-a-game
  let { view } = $props()

  let error = $state('')

  const nameOf = id => view.players.find(p => p.id === id)?.name
  const names = ids => ids.map(nameOf).join(', ')
  const offline = $derived(view.players.filter(p => !p.connected).map(p => p.id))
  const poll = $derived(view.abandonPoll)

  async function send (event, payload = {}) {
    const res = await request(event, payload)
    error = res.ok ? '' : res.error
  }
</script>

{#if !view.winner && (offline.length || poll)}
  <section class="panel flex flex-wrap items-center gap-3" aria-label="Votação para encerrar o jogo">
    <p role="status" class="min-w-0 grow">
      {#if !poll}
        {names(offline)} {offline.length > 1 ? 'estão desconectados' : 'está desconectado'}.
        Se ninguém quiser esperar, os jogadores conectados podem votar para encerrar o jogo.
      {:else if poll.status === 'declined'}
        {nameOf(poll.declinedBy)} não concordou em encerrar o jogo.
      {:else if poll.by === view.you}
        Você propôs encerrar o jogo. Aguardando: {names(poll.waiting)}.
      {:else if poll.waiting.includes(view.you)}
        {nameOf(poll.by)} propôs encerrar o jogo. Ele ficará registrado como abandonado.
      {:else}
        Você concordou em encerrar o jogo. Aguardando: {names(poll.waiting)}.
      {/if}
    </p>

    {#if !poll}
      <button type="button" class="btn" onclick={() => send(EVENTS.GAME_ABANDON_PROPOSE)}>Propor encerrar</button>
    {:else if poll.status === 'declined'}
      <button type="button" class="btn" onclick={() => send(EVENTS.GAME_ABANDON_CANCEL)}>OK</button>
    {:else if poll.by === view.you}
      <button type="button" class="btn" onclick={() => send(EVENTS.GAME_ABANDON_CANCEL)}>Cancelar</button>
    {:else if poll.waiting.includes(view.you)}
      <button type="button" class="btn btn-danger" onclick={() => send(EVENTS.GAME_ABANDON_VOTE, { agree: true })}>Concordo</button>
      <button type="button" class="btn" onclick={() => send(EVENTS.GAME_ABANDON_VOTE, { agree: false })}>Não concordo</button>
    {/if}
    <p class="error" role="alert">{error}</p>
  </section>
{/if}
