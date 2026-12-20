<script>
  import Modal from './Modal.svelte'
  import ScoreTable from './ScoreTable.svelte'

  let { summary, onclose } = $props()

  let open = $state(true)

  const title = $derived(summary.winner ? `Equipe ${summary.winner} venceu o jogo!` : 'Fim da rodada')
</script>

<!-- One close path for the button and Escape. See docs/DECISIONS.md#dialogs-use-the-native-dialog-element -->
<Modal bind:open labelledby="round-over-title" {onclose}>
  <h2 id="round-over-title" class="animate-reveal! font-display">{title}</h2>

  <ScoreTable caption="Pontos da rodada" rows={summary.players} teamRound={summary.points} teamTotal={summary.scores} />

  <div>
    <button type="button" class="btn" onclick={() => (open = false)}>Continuar</button>
  </div>
</Modal>
