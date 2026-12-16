<script>
  import { DECK_STYLES } from '../../../shared/constants.js'
  import { chooseDeck } from '../lib/connection.js'
  import { deckStyle } from '../lib/deckStyle.js'

  const LABELS = { french: 'Francês', spanish: 'Espanhol' }
</script>

<label class="flex items-center gap-2 text-sm">
  Baralho
  <select
    class="rounded-xl border border-stone-300 bg-white px-2 py-1"
    value={$deckStyle}
    onchange={e => chooseDeck(e.currentTarget.value)}
  >
    {#each DECK_STYLES as style (style)}
      <option value={style}>{LABELS[style]}</option>
    {/each}
  </select>
</label>
