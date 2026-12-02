<script>
  import { TEAMS } from '../../../shared/constants.js'

  // rows: [{ id, name, team, points }]. Team totals are shown only in 4-player games,
  // where a team has two people. In 2-player games the player is the team.
  let { caption, rows, teamPoints } = $props()

  const fourPlayers = $derived(rows.length === 4)
</script>

<table class="w-full text-left text-sm">
  <caption class="pb-2 text-left font-semibold">{caption}</caption>
  <thead>
    <tr class="border-b border-stone-200 text-stone-500">
      <th scope="col" class="py-1 font-medium">Jogador</th>
      {#if fourPlayers}<th scope="col" class="py-1 font-medium">Equipe</th>{/if}
      <th scope="col" class="py-1 text-right font-medium">Pontos</th>
    </tr>
  </thead>
  <tbody>
    {#each rows as r (r.id)}
      <tr>
        <th scope="row" class="py-1 font-medium">{r.name}</th>
        {#if fourPlayers}<td class="py-1">{r.team}</td>{/if}
        <td class="py-1 text-right font-mono">{r.points}</td>
      </tr>
    {/each}
  </tbody>
  {#if fourPlayers}
    <tfoot class="border-t border-stone-200">
      {#each TEAMS as t (t)}
        <tr>
          <th scope="row" class="py-1 font-semibold">Total equipe {t}</th>
          <td></td>
          <td class="py-1 text-right font-mono font-semibold">{teamPoints[t]}</td>
        </tr>
      {/each}
    </tfoot>
  {/if}
</table>
