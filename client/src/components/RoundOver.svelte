<script>
  import ScoreTable from './ScoreTable.svelte'

  let { summary, onclose } = $props()

  let dialog = $state(null)

  const title = $derived(summary.winner ? `Equipe ${summary.winner} venceu o jogo!` : 'Fim da rodada')

  // See docs/DECISIONS.md#dialogs-use-the-native-dialog-element
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal()
  })
</script>

<!-- One close path for the button and Escape. See docs/DECISIONS.md#dialogs-use-the-native-dialog-element -->
<dialog bind:this={dialog} aria-labelledby="round-over-title" onclose={onclose} class="flex flex-col gap-4 max-w-2xl">
  <h2 id="round-over-title">{title}</h2>

  <ScoreTable caption="Pontos da rodada" rows={summary.players} teamRound={summary.points} teamTotal={summary.scores} />

  <div>
    <button type="button" class="btn" onclick={() => dialog.close()}>Continuar</button>
  </div>
</dialog>
