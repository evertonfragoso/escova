<script>
  import Modal from './Modal.svelte'

  let { history, onclose } = $props()

  let open = $state(true)

  const RESULTS = { won: 'Vitória', lost: 'Derrota', abandoned: 'Abandonado' }
  const when = ms => new Date(ms).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
</script>

<Modal bind:open labelledby="history-title" {onclose}>
  <h2 id="history-title" class="animate-reveal! font-display">Histórico</h2>
  <p>
    {history.stats.played} jogos · {history.stats.won} vitórias · {history.stats.lost} derrotas ·
    {history.stats.abandoned} abandonados
  </p>

  {#if history.games.length}
    <div class="overflow-x-auto">
      <table class="w-full table-fixed text-left text-sm [&_td:first-child]:w-28 [&_td:last-child]:w-16 [&_th:first-child]:w-28 [&_th:last-child]:w-16">
        <thead>
          <tr class="border-b border-stone-200 text-stone-500">
            <th scope="col" class="py-1 font-medium">Data</th>
            <th scope="col" class="py-1 font-medium">Resultado</th>
            <th scope="col" class="py-1 text-center font-medium">Placar</th>
            <th scope="col" class="py-1 text-right font-medium">Pontos</th>
          </tr>
        </thead>
        <tbody>
          {#each history.games as g, i (g.id)}
            <tr style="--i: {i}" class="animate-rise [animation-delay:calc(.2s+var(--i)*45ms)] even:bg-stone-100">
              <td class="py-1 align-top">{when(g.finishedAt)}</td>
              <td class="py-1">
                {RESULTS[g.result]}{#if g.forfeit} · {g.result === 'won' ? 'o adversário desistiu' : 'desistência'}{/if}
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

  <div><button type="button" class="btn" onclick={() => (open = false)}>Fechar</button></div>
</Modal>
