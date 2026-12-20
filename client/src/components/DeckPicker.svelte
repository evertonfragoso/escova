<script>
  import { DECK_STYLES } from '../../../shared/constants.js'
  import { chooseDeck } from '../lib/connection.js'
  import { deckStyle } from '../lib/deckStyle.js'
  import Select from './Select.svelte'

  const LABELS = { french: 'Francês', spanish: 'Espanhol' }
  const options = DECK_STYLES.map(style => ({ value: style, label: LABELS[style] }))
</script>

<Select label="Baralho" {options} value={$deckStyle} onchange={chooseDeck} />
