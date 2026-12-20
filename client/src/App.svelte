<script>
  import { roomState, roundSummary, dismissRoundSummary } from './lib/connection.js'
  import { activeDialog } from './lib/view.js'
  import Lobby from './components/Lobby.svelte'
  import Board from './components/Board.svelte'
  import RoundOver from './components/RoundOver.svelte'
  import GameOver from './components/GameOver.svelte'
  import Menu from './components/Menu.svelte'

  let menuOpen = $state(false)
</script>

<main class="mx-auto flex max-w-5xl flex-col gap-4 p-4">
  <header class="relative flex items-center justify-center py-2">
    <h1 class="title text-center font-display text-5xl font-black tracking-tight text-emerald-950">Escova</h1>
    <button
      type="button"
      aria-label="Abrir menu"
      aria-haspopup="dialog"
      onclick={() => (menuOpen = true)}
      class="group absolute right-0 flex size-12 flex-col items-end justify-center gap-1.5 rounded-2xl bg-white/80 px-3.5
        shadow-sm ring-1 ring-stone-900/10 backdrop-blur transition hover:bg-white active:scale-95
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      <span class="h-0.5 w-full rounded-full bg-stone-800"></span>
      <span class="h-0.5 w-3/4 rounded-full bg-stone-800 transition-[width] duration-250 ease-move group-hover:w-full"></span>
      <span class="h-0.5 w-1/2 rounded-full bg-stone-800 transition-[width] duration-250 ease-move group-hover:w-full"></span>
    </button>
  </header>

  {#if $roomState?.started}
    <Board view={$roomState} />
  {:else}
    <Lobby view={$roomState} />
  {/if}

  {#if activeDialog({ view: $roomState, roundSummary: $roundSummary }) === 'game'}
    <GameOver view={$roomState} />
  {:else if activeDialog({ view: $roomState, roundSummary: $roundSummary }) === 'round'}
    <RoundOver summary={$roundSummary} onclose={dismissRoundSummary} />
  {/if}

  <Menu bind:open={menuOpen} inRoom={Boolean($roomState)} />
</main>
