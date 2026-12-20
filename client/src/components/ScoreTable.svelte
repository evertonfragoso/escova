<script>
  import { TEAMS } from '../../../shared/constants.js'

  // Team totals appear only in 4-player games. See docs/RULES.md#players-and-teams
  let { caption, rows, teamRound = null, teamTotal } = $props()

  const fourPlayers = $derived(rows.length === 4)
  const showRound = $derived(teamRound !== null)
  const columns = [
    { key: 'escovas', label: 'Escovas' },
    { key: 'seteBelo', label: '7 de ouros' },
    { key: 'primeira', label: 'Primeira' },
    { key: 'diamonds', label: 'Mais ouros' },
    { key: 'cards', label: 'Mais cartas' }
  ]
</script>

<div class="overflow-x-auto">
  <table class="w-full table-fixed text-left text-sm [&_td:first-child]:w-28 [&_td:last-child]:w-16 [&_th:first-child]:w-28 [&_th:last-child]:w-16">
    <caption class="pb-2 text-left font-semibold">{caption}</caption>
    <thead>
      <tr class="border-b border-stone-200 text-stone-500">
        <th scope="col" class="py-1 font-medium">Jogador</th>
        {#if fourPlayers}<th scope="col" class="py-1 font-medium">Equipe</th>{/if}
        {#each columns as col (col.key)}
          <th scope="col" class="py-1 text-center font-medium">{col.label}</th>
        {/each}
        {#if showRound}<th scope="col" class="py-1 text-center font-medium">Rodada</th>{/if}
        <th scope="col" class="py-1 text-right font-medium">Total</th>
      </tr>
    </thead>
    <tbody>
      {#each rows as r, i (r.id)}
        <tr style="--i: {i}" class="animate-rise [animation-delay:calc(.2s+var(--i)*45ms)] even:bg-stone-100">
          <th scope="row" class="py-1 font-medium">{r.name}</th>
          {#if fourPlayers}<td class="py-1">{r.team}</td>{/if}
          {#each columns as col (col.key)}
            <td class="py-1 text-center font-mono">{r[col.key]}</td>
          {/each}
          {#if showRound}<td class="py-1 text-center font-mono font-semibold">{r.points}</td>{/if}
          <td class="py-1 text-right font-mono font-semibold">{r.total}</td>
        </tr>
      {/each}
    </tbody>
    {#if fourPlayers}
      <tfoot class="border-t border-stone-200">
        {#each TEAMS as t (t)}
          <tr>
            <th scope="row" class="py-1 font-semibold">Total equipe {t}</th>
            <td></td>
            {#each columns as col (col.key)}<td></td>{/each}
            {#if showRound}<td class="py-1 text-center font-mono font-semibold">{teamRound[t]}</td>{/if}
            <td class="py-1 text-right font-mono font-semibold">{teamTotal[t]}</td>
          </tr>
        {/each}
      </tfoot>
    {/if}
  </table>
</div>
