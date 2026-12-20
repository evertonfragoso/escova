<script>
  import { flip } from 'svelte/animate'
  import { SvelteSet } from 'svelte/reactivity'
  import CardView from './CardView.svelte'
  import DeckPile from './DeckPile.svelte'
  import StallBanner from './StallBanner.svelte'
  import { EVENTS } from '../../../shared/events.js'
  import { TEAMS, TAKE_SUM } from '../../../shared/constants.js'
  import { request } from '../lib/connection.js'
  import { motion } from '../lib/motion.js'
  import { selectionSum, canDiscard, canCapture, prune } from '../lib/view.js'

  let { view } = $props()

  const { send, receive } = motion

  let selectedHand = $state(null)
  let selectedTable = new SvelteSet()
  let error = $state('')

  const round = $derived(view.round)
  const me = $derived(round.players.find(p => p.id === view.you))
  const myTurn = $derived(round.currentPlayerId === view.you)
  const onTurn = $derived(round.players.find(p => p.id === round.currentPlayerId))
  const handCard = $derived(me?.hand?.find(c => c.id === selectedHand) ?? null)
  const sum = $derived(selectionSum({ handCard, table: round.table, selectedTableIds: selectedTable }))
  const discardOk = $derived(canDiscard({ myTurn, cardSelected: !!selectedHand, tableCount: selectedTable.size }))
  const captureOk = $derived(canCapture({ myTurn, cardSelected: !!selectedHand, tableCount: selectedTable.size, sum }))
  // Over 15 is the only wrong state while building a selection, so only that turns red
  const sumClass = $derived(sum > TAKE_SUM ? 'bad' : sum === TAKE_SUM ? 'ok' : '')
  // One action button, not two: capture once table cards are picked, discard otherwise
  const capturing = $derived(selectedTable.size > 0)
  const actionOk = $derived(capturing ? captureOk : discardOk)

  // Every turn change counts as use, so the board animates less as the game goes on
  $effect(() => {
    const turn = round.currentPlayerId
    if (turn) motion.tick()
  })

  // Keep selections valid after every server update
  $effect(() => {
    const next = prune(view, selectedHand, selectedTable)
    if (next.hand !== selectedHand) selectedHand = next.hand
    for (const id of selectedTable) if (!next.table.has(id)) selectedTable.delete(id)
  })

  function pickHand (id) {
    selectedHand = selectedHand === id ? null : id
  }

  function toggleTable (id) {
    if (!selectedTable.delete(id)) selectedTable.add(id)
  }

  async function play () {
    const res = await request(EVENTS.GAME_PLAY, { cardId: selectedHand, tableCardIds: [...selectedTable] })
    if (!res.ok) return (error = res.error)
    error = ''
    selectedHand = null
    selectedTable.clear()
  }
</script>

<header class="scorebar" aria-label="Placar">
  {#each TEAMS as t (t)}
    <p class="team-score">
      <span class="team-name">Equipe {t}:</span>
      {#key view.scores[t]}<span class="num pulse">{view.scores[t]}</span>{/key}
    </p>
  {/each}
  <p class="goal">Meta: {view.targetScore}</p>
</header>

<StallBanner {view} />

<ol class="seat-grid" aria-label="Jogadores">
  {#each round.players as p, i (p.id)}
    {@const info = view.players.find(x => x.id === p.id)}
    <li style="--i: {i}" aria-current={p.id === round.currentPlayerId ? 'step' : undefined} class:offline={!info.connected}>
      <p class="seat-name">
        {p.name}{p.id === view.you ? ' (Você)' : ''}
        {#if !info.connected}<span class="muted">(desconectado)</span>{/if}
      </p>
      <p class="seat-team">Equipe {p.team}</p>
      <p class="seat-meta">
        <span class="pips" role="img" aria-label="{p.handSize} cartas na mão">
          {#each Array(p.handSize) as _, k (k)}<i></i>{/each}
        </span>
        {#key p.capturedCount}<span class="pulse">{p.capturedCount}</span>{/key} capturadas
      </p>
      {#if p.escovas || p.hasSeteBelo}
        <p class="seat-badges">
          {#each Array.from({ length: p.escovas }) as _, k (k)}
            <span class="badge pulse" title="{p.escovas} Escovas"><img src="/images/escova.png" alt="Escova" /></span>
          {/each}
          {#if p.hasSeteBelo}
            <span class="badge pulse" title="Sete belo (7 de ouros)"><img src="/images/7belo.png" alt="Sete belo (7 de ouros)" /></span>
          {/if}
        </p>
      {/if}
    </li>
  {/each}
</ol>

<section class="felt" aria-labelledby="table-title">
  <h2 id="table-title">
    Mesa
    <span class="muted pl-3">Monte: {round.deckSize} cartas</span>
  </h2>
  <div class="table-area">
    <DeckPile count={round.deckSize} />
    <div class="table-cards">
      {#if round.table.length}
        {#each round.table as c (c.id)}
          <div class="slot" in:receive={{ key: c.id }} out:send={{ key: c.id }} animate:flip={{ duration: motion.ms(200) }}>
            <CardView card={c} selectable={myTurn} selected={selectedTable.has(c.id)} onselect={toggleTable} />
          </div>
        {/each}
      {:else}
        <p class="text-white/80">Mesa vazia</p>
      {/if}
    </div>
  </div>
</section>

<section class="felt" aria-labelledby="hand-title">
  <h2 id="hand-title">Minhas cartas</h2>
  <div class="hand-area" class:waiting={!myTurn}>
    {#if me?.hand}
      {#each me.hand as c, i (c.id)}
        <div
          class="slot"
          class:dim={selectedHand && selectedHand !== c.id}
          in:receive={{ key: c.id, delay: motion.ms(i * 70) }}
          out:send={{ key: c.id }}
          animate:flip={{ duration: motion.ms(200) }}
        >
          <CardView card={c} selectable={myTurn} selected={selectedHand === c.id} onselect={pickHand} />
        </div>
      {/each}
    {/if}
  </div>
</section>

<section class="action-bar" aria-label="Jogada">
  <div class="sum-wrap">
    <span class="status-icon" class:ok={sum === TAKE_SUM} aria-hidden="true">
      <svg class="dash" viewBox="0 0 24 24"><path d="M6 12h12" /></svg>
      <svg class="check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
    </span>
    <output class="sum {sumClass}" aria-label="Soma das cartas selecionadas">Soma: {sum}</output>
  </div>
  <p class="muted status" role="status">
    {#if myTurn}
      Sua vez: escolha uma carta da mão e, se quiser capturar, cartas da mesa que somem 15.
    {:else}
      Aguardando {onTurn?.name ?? ''}
    {/if}
  </p>
  <button type="button" class="btn btn-lg" class:btn-primary={capturing} disabled={!actionOk} onclick={play}>
    {capturing ? 'Capturar' : 'Descartar'}
  </button>
</section>

<section class="panel flex flex-col gap-2" aria-labelledby="captured-title">
  <h2 id="captured-title">Cartas capturadas</h2>
  {#each round.players as p (p.id)}
    <details>
      <summary class="cursor-pointer">{p.name}{p.id === view.you ? ' (Você)' : ''} ({p.captured.length})</summary>
      <div class="flex flex-wrap pt-2 [--card_w:56px]">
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
