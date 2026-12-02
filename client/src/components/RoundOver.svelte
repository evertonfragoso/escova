<script>
  import ScoreTable from './ScoreTable.svelte'

  let { summary, onclose } = $props()

  let dialog = $state(null)

  const title = $derived(summary.winner ? `Equipe ${summary.winner} venceu o jogo!` : 'Fim da rodada')

  // showModal() gives focus trapping, a backdrop, and Escape to close for free
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal()
  })
</script>

<!-- 'close' fires for the button and for Escape alike, so onclose runs in one place -->
<dialog bind:this={dialog} aria-labelledby="round-over-title" onclose={onclose} class="flex flex-col gap-4 max-w-2xl">
  <h2 id="round-over-title">{title}</h2>

  <ScoreTable caption="Pontos da rodada" rows={summary.players} teamRound={summary.points} teamTotal={summary.scores} />

  <div>
    <button type="button" class="btn" onclick={() => dialog.close()}>Continuar</button>
  </div>
</dialog>
