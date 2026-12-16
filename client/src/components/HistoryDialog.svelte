<script>
  let { history, onclose } = $props()

  let dialog = $state(null)

  const RESULTS = { won: 'Vitória', lost: 'Derrota', abandoned: 'Abandonado' }
  const when = ms => new Date(ms).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

  // See docs/DECISIONS.md#dialogs-use-the-native-dialog-element
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal()
  })
</script>

<dialog bind:this={dialog} aria-labelledby="history-title" onclose={onclose} class="flex flex-col gap-4 max-w-2xl">
  <h2 id="history-title">Histórico</h2>
  <p>
    {history.stats.played} jogos · {history.stats.won} vitórias · {history.stats.lost} derrotas ·
    {history.stats.abandoned} abandonados
  </p>

  {#if history.games.length}
    <div class="overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead>
          <tr class="border-b border-stone-200 text-stone-500">
            <th scope="col" class="py-1 font-medium">Data</th>
            <th scope="col" class="py-1 font-medium">Resultado</th>
            <th scope="col" class="py-1 text-center font-medium">Placar</th>
            <th scope="col" class="py-1 text-right font-medium">Pontos</th>
          </tr>
        </thead>
        <tbody>
          {#each history.games as g (g.id)}
            <tr>
              <td class="py-1 align-top">{when(g.finishedAt)}</td>
              <td class="py-1">
                {RESULTS[g.result]}
                <small class="muted block">
                  {#if g.partners}com {g.partners} · {/if}contra {g.opponents}
                </small>
              </td>
              <td class="py-1 text-center font-mono align-top">{g.scores.A} × {g.scores.B}</td>
              <td class="py-1 text-right font-mono align-top">{g.points}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {:else}
    <p class="muted">Nenhum jogo ainda.</p>
  {/if}

  <div><button type="button" class="btn" onclick={() => dialog.close()}>Fechar</button></div>
</dialog>
