<script>
  import { flip } from 'svelte/animate'
  import { SvelteSet } from 'svelte/reactivity'
  import CardView from './CardView.svelte'
  import DeckPile from './DeckPile.svelte'
  import Seat from './Seat.svelte'
  import AbandonPoll from './AbandonPoll.svelte'
  import ForfeitDialog from './ForfeitDialog.svelte'
  import StallBanner from './StallBanner.svelte'
  import { EVENTS } from '../../../shared/events.js'
  import { TEAMS, TAKE_SUM } from '../../../shared/constants.js'
  import { request } from '../lib/connection.js'
  import { motion } from '../lib/motion.js'
  import { selectionSum, canDiscard, canCapture, prune, seatsAround } from '../lib/view.js'

  let { view } = $props()

  const { send, receive } = motion

  const SUM_COLOR = { '': 'text-stone-500', ok: 'text-emerald-600 animate-pulse-ok', bad: 'text-rose-600' }

  // Where each chair sits on the table. On a phone the opponents share one row above the table.
  const PLACEMENT = {
    top: 'col-start-2 row-start-1 w-full md:w-auto',
    left: 'col-start-1 row-start-1 w-full md:row-start-2 md:w-auto',
    right: 'col-start-3 row-start-1 w-full md:row-start-2 md:w-auto',
    you: 'col-span-3 col-start-1 row-start-3'
  }

  let selectedHand = $state(null)
  let selectedTable = new SvelteSet()
  let error = $state('')
  let forfeiting = $state(false)

  const round = $derived(view.round)
  const me = $derived(round.players.find(p => p.id === view.you))
  const myTurn = $derived(round.currentPlayerId === view.you)
  const seating = $derived(seatsAround(round.players, view.you))
  const slotOf = $derived(new Map([[seating.you.id, 'you'], ...seating.others.map(o => [o.player.id, o.slot])]))
  const sideSeats = $derived(seating.others.length > 1) // 4 players: opponents also sit left and right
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

<header class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 rounded-2xl bg-stone-900 px-5 py-3 text-white shadow-lg" aria-label="Placar">
  {#each TEAMS as t (t)}
    <p class="flex items-baseline gap-2 text-lg">
      <span>Equipe {t}:</span>
      {#key view.scores[t]}<span class="inline-block animate-pulse-ok font-mono text-3xl font-bold text-amber-300">{view.scores[t]}</span>{/key}
    </p>
  {/each}
  <p class="flex items-center gap-3 text-sm text-white/60">
    Meta: {view.targetScore}
    {#if !view.winner}
      <button
        type="button"
        class="rounded-lg px-3 py-1 text-xs text-white/70 ring-1 ring-white/20 transition hover:bg-white/10 hover:text-white active:scale-95"
        onclick={() => (forfeiting = true)}
      >Desistir</button>
    {/if}
  </p>
</header>

<StallBanner {view} />
<AbandonPoll {view} />

{#if forfeiting}
  <ForfeitDialog team={me.team} capacity={view.capacity} onclose={() => (forfeiting = false)} />
{/if}

<!-- One table: a wooden rim, one piece of felt, the house in the middle and the hand in a tray at the bottom -->
<div class="rounded-4xl bg-linear-to-b from-amber-800 to-amber-950 p-2 shadow-2xl ring-1 ring-black/40 md:rounded-[5rem] md:p-3.5">
  <div
    class="relative isolate grid grid-cols-3 gap-3 overflow-hidden rounded-3xl bg-emerald-900 bg-[url('/images/background.jpg')] bg-cover p-3
      text-white ring-2 ring-gold/50 ring-inset md:grid-cols-[minmax(0,11rem)_1fr_minmax(0,11rem)] md:rounded-[4.4rem] md:p-6"
  >
    <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 bg-radial-[at_50%_35%] from-white/10 to-black/40"></div>

    <ol class="contents" aria-label="Jogadores">
      {#each round.players as p, i (p.id)}
        <Seat
          player={p}
          info={view.players.find(x => x.id === p.id)}
          you={p.id === view.you}
          current={p.id === round.currentPlayerId}
          placement={PLACEMENT[slotOf.get(p.id)]}
          index={i}
        />
      {/each}
    </ol>

    <section
      class="relative col-span-3 col-start-1 row-start-2 flex items-center gap-4 rounded-4xl bg-black/10 p-3 ring-1 ring-white/10 {sideSeats ? 'md:col-span-1 md:col-start-2' : 'md:col-span-3 md:col-start-1'}"
      aria-labelledby="table-title"
    >
      <div class="flex flex-col items-center gap-2">
        <DeckPile count={round.deckSize} />
        <p class="text-xs text-white/70">Monte: {round.deckSize}</p>
      </div>
      <h2 id="table-title" class="absolute -top-2.5 left-8 rounded-full bg-emerald-950 px-3 py-0.5 text-xs font-semibold tracking-widest text-gold uppercase ring-1 ring-gold/40">Mesa</h2>
      <div class="flex min-h-40 min-w-0 grow flex-col gap-1">
        <div class="table-cards flex grow flex-wrap items-center justify-center gap-1">
          {#if round.table.length}
            {#each round.table as c (c.id)}
              <div class="inline-block" in:receive={{ key: c.id }} out:send={{ key: c.id }} animate:flip={{ duration: motion.ms(200) }}>
                <CardView card={c} selectable={myTurn} selected={selectedTable.has(c.id)} onselect={toggleTable} />
              </div>
            {/each}
          {:else}
            <p class="text-white/80">Mesa vazia</p>
          {/if}
        </div>
      </div>
    </section>

    <!-- The hand tray: the same felt, a shade darker, with a curved gold edge -->
    <div
      aria-hidden="true"
      class="col-span-3 col-start-1 row-span-2 row-start-3 -mx-3 -mt-1 -mb-3 rounded-t-[50%_3rem] border-t border-gold/40
        bg-linear-to-b from-black/30 to-black/10 md:-mx-6 md:-mb-6"
    ></div>

    <section class="col-span-3 col-start-1 row-start-4 flex flex-col items-center" aria-labelledby="hand-title">
      <h2 id="hand-title" class="sr-only">Minhas cartas</h2>
      <div class="hand-area flex min-h-40 flex-wrap items-center justify-center gap-1 {myTurn ? '' : 'brightness-90 saturate-75'}">
        {#if me?.hand}
          {#each me.hand as c, i (c.id)}
            <div
              class="inline-block transition-opacity duration-200 ease-move {selectedHand && selectedHand !== c.id ? 'opacity-55' : ''}"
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
  </div>
</div>

<section class="sticky bottom-3 z-5 flex flex-wrap items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-lg ring-1 ring-stone-900/10 backdrop-blur" aria-label="Jogada">
  <div class="flex items-center gap-2">
    <span
      class="group/icon grid size-7 place-items-center rounded-full bg-stone-200 text-stone-500 transition-colors duration-200 ease-move
        data-ok:bg-emerald-600 data-ok:text-white"
      data-ok={sum === TAKE_SUM ? '' : undefined}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        class="col-start-1 row-start-1 size-4 fill-none stroke-current stroke-[2.5] transition duration-200 ease-move
          group-data-ok/icon:scale-40 group-data-ok/icon:opacity-0 group-data-ok/icon:blur-xs"
      ><path d="M6 12h12" stroke-linecap="round" /></svg>
      <svg
        viewBox="0 0 24 24"
        class="col-start-1 row-start-1 size-4 scale-40 fill-none stroke-current stroke-[2.5] opacity-0 blur-xs transition duration-200 ease-move
          group-data-ok/icon:scale-100 group-data-ok/icon:opacity-100 group-data-ok/icon:blur-none"
      ><path d="m5 12.5 4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </span>
    <output
      class="inline-block font-mono text-2xl font-bold transition-colors duration-200 ease-move {SUM_COLOR[sumClass]}"
      aria-label="Soma das cartas selecionadas"
    >Soma: {sum}</output>
  </div>
  <p class="muted order-last basis-full sm:order-0 sm:min-w-0 sm:grow sm:basis-0" role="status">
    {#if myTurn}
      Sua vez: escolha uma carta da mão e, se quiser capturar, cartas da mesa que somem 15.
    {:else}
      Aguardando {onTurn?.name ?? ''}
    {/if}
  </p>
  <button type="button" class="btn min-h-14 flex-1 text-base sm:min-w-56 sm:flex-none" class:btn-primary={capturing} disabled={!actionOk} onclick={play}>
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
