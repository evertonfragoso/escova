<script>
  import PointsTable from './PointsTable.svelte'

  let { summary, onclose } = $props()

  let dialog = $state(null)

  const title = $derived(summary.winner ? `Equipe ${summary.winner} venceu o jogo!` : 'Fim da rodada')
  const rows = $derived(summary.players.map(p => ({ id: p.id, name: p.name, team: p.team, points: p.points })))

  // showModal() gives focus trapping, a backdrop, and Escape to close for free
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal()
  })
</script>

<!-- 'close' fires for the button and for Escape alike, so onclose runs in one place -->
<dialog bind:this={dialog} aria-labelledby="round-over-title" onclose={onclose} class="flex flex-col gap-4">
  <h2 id="round-over-title">{title}</h2>

  <PointsTable caption="Pontos da rodada" {rows} teamPoints={summary.points} />

  <div>
    <button type="button" class="btn" onclick={() => dialog.close()}>Continuar</button>
  </div>
</dialog>
