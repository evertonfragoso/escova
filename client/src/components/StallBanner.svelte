<script>
  import { EVENTS } from '../../../shared/events.js'
  import { request } from '../lib/connection.js'
  import { stallBanner } from '../lib/view.js'

  // Countdown banner for a stalled public game. See docs/RULES.md#disconnects
  let { view } = $props()

  let now = $state(performance.now())
  let error = $state('')

  // Tick only while someone is being waited for; stallBanner decides when to show
  $effect(() => {
    if (!view.stall) return
    const id = setInterval(() => { now = performance.now() }, 250)
    return () => clearInterval(id)
  })

  const banner = $derived(stallBanner({ stall: view.stall, receivedAt: view.receivedAt, now }))
  const nameOf = id => view.players.find(p => p.id === id)?.name

  async function setPaused (paused) {
    const res = await request(EVENTS.GAME_PAUSE, { paused })
    error = res.ok ? '' : res.error
  }
</script>

{#if banner}
  <section class="panel flex flex-wrap items-center gap-3" aria-label="Jogador desconectado">
    <p role="status">
      {#if banner.paused}
        {nameOf(banner.pausedBy)} pausou a contagem. {nameOf(view.stall.seatId)} ainda está desconectado.
      {:else}
        {nameOf(view.stall.seatId)} está desconectado. O jogo será encerrado em
      {/if}
      <strong class="font-mono" aria-hidden="true">{banner.seconds}s</strong>
    </p>
    {#if banner.paused}
      <button type="button" class="btn" onclick={() => setPaused(false)}>Retomar</button>
    {:else if banner.canPause}
      <button type="button" class="btn" onclick={() => setPaused(true)}>Pausar contagem</button>
    {/if}
    <p class="error" role="alert">{error}</p>
  </section>
{/if}
