<script>
  import { SvelteSet } from 'svelte/reactivity'
  import CardView from './CardView.svelte'
  import DeckPile from './DeckPile.svelte'
  import { EVENTS } from '../../../shared/events.js'
  import { TEAMS, TARGET_SCORE, TAKE_SUM } from '../../../shared/constants.js'
  import { request } from '../lib/connection.js'
  import { selectionSum, canDiscard, canCapture, prune } from '../lib/view.js'

  let { view } = $props()

  let selectedHand = $state(null)
  let selectedTable = $state(new Set())
  let error = $state('')

  const round = $derived(view.round)
  const me = $derived(round.players.find(p => p.id === view.you))
  const myTurn = $derived(round.currentPlayerId === view.you)
  const onTurn = $derived(round.players.find(p => p.id === round.currentPlayerId))
  const handCard = $derived(me?.hand?.find(c => c.id === selectedHand) ?? null)
  const sum = $derived(selectionSum({ handCard, table: round.table, selectedTableIds: selectedTable }))
  const discardOk = $derived(canDiscard({ myTurn, cardSelected: !!selectedHand, tableCount: selectedTable.size }))
  const captureOk = $derived(canCapture({ myTurn, cardSelected: !!selectedHand, tableCount: selectedTable.size, sum }))
  const sumClass = $derived(sum === TAKE_SUM ? 'ok' : (selectedTable.size || selectedHand ? 'bad' : ''))

  // Keep selections valid after every server update
  $effect(() => {
    const next = prune(view, selectedHand, selectedTable)
    if (next.hand !== selectedHand) selectedHand = next.hand
    if (next.table.size !== selectedTable.size) selectedTable = next.table
  })

  function pickHand (id) {
    selectedHand = selectedHand === id ? null : id
  }

  function toggleTable (id) {
    const next = new SvelteSet(selectedTable)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    selectedTable = next
  }

  async function play (tableCardIds) {
    const res = await request(EVENTS.GAME_PLAY, { cardId: selectedHand, tableCardIds })
    if (!res.ok) return (error = res.error)
    error = ''
    selectedHand = null
    selectedTable = new Set()
  }
</script>

<header class="panel flex flex-wrap items-baseline gap-x-6 gap-y-1">
  {#each TEAMS as t (t)}
    <p class="text-lg"><strong>Equipe {t}:</strong> <span class="font-mono text-2xl font-bold">{view.scores[t]}</span></p>
  {/each}
  <p class="muted">Meta: {TARGET_SCORE}</p>
</header>

<ol class="seat-grid" aria-label="Jogadores">
  {#each round.players as p (p.id)}
    {@const info = view.players.find(x => x.id === p.id)}
    <li aria-current={p.id === round.currentPlayerId ? 'step' : undefined} class:offline={!info.connected}>
      <p class="seat-name">
        {p.name}{p.id === view.you ? ' (Você)' : ''}
        {#if !info.connected}<span class="muted">(desconectado)</span>{/if}
      </p>
      <p class="seat-team">Equipe {p.team}</p>
      <p>Cartas na mão: {p.handSize}</p>
      <p>Cartas capturadas: {p.capturedCount}</p>
      {#if p.escovas}
        <p title="{p.escovas} Escovas">
          {#each Array.from({ length: p.escovas }) as _, i (i)}
            <span class="badge"><img src="/images/escova.png" alt="Escova" /></span>
          {/each}
        </p>
      {/if}
      {#if p.hasSeteBelo}
        <p class="badge" title="Sete belo (7 de ouros)"><img src="/images/7belo.png" alt="Sete belo (7 de ouros)" /></p>
      {/if}
    </li>
  {/each}
</ol>

<section class="panel flex flex-col gap-3" aria-labelledby="table-title">
  <h2 id="table-title">
    Mesa
    <span class="muted pl-3">Monte: {round.deckSize} cartas</span>
  </h2>
  <div class="table-area">
    <DeckPile count={round.deckSize} />
    <div class="table-cards">
      {#if round.table.length}
        {#each round.table as c (c.id)}
          <CardView card={c} selectable={myTurn} selected={selectedTable.has(c.id)} onselect={toggleTable} />
        {/each}
      {:else}
        <p class="text-white/80">Mesa vazia</p>
      {/if}
    </div>
  </div>
</section>

<section class="panel flex flex-col gap-3" aria-labelledby="hand-title">
  <h2 id="hand-title">Minhas cartas</h2>
  <div class="hand-area">
    {#if me?.hand}
      {#each me.hand as c (c.id)}
        <CardView card={c} selectable={myTurn} selected={selectedHand === c.id} onselect={pickHand} />
      {/each}
    {/if}
  </div>
</section>

<section class="panel flex flex-wrap items-center gap-3" aria-label="Jogada">
  <output class="sum {sumClass}" aria-label="Soma das cartas selecionadas">Soma: {sum}</output>
  <button type="button" class="btn" disabled={!discardOk} onclick={() => play([])}>Descartar</button>
  <button type="button" class="btn btn-primary" disabled={!captureOk} onclick={() => play([...selectedTable])}>Capturar</button>
  <p class="muted basis-full sm:basis-auto" role="status">
    {#if myTurn}
      Sua vez: escolha uma carta da mão e, se quiser capturar, cartas da mesa que somem 15.
    {:else}
      Aguardando {onTurn?.name ?? ''}
    {/if}
  </p>
</section>

<section class="panel flex flex-col gap-3" aria-labelledby="captured-title">
  <h2 id="captured-title">Cartas capturadas</h2>
  {#each round.players as p (p.id)}
    <details>
      <summary class="cursor-pointer">{p.name}{p.id === view.you ? ' (Você)' : ''} ({p.captured.length})</summary>
      <div class="flex flex-wrap pt-2">
        {#each p.captured as c (c.id)}
          <CardView card={c} />
        {:else}
          <p class="muted">Nenhuma carta capturada</p>
        {/each}
      </div>
    </details>
  {/each}
</section>

<p class="error" role="alert">{error}</p>
