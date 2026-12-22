<script>
  import { EVENTS } from '../../../shared/events.js'
  import { request } from '../lib/connection.js'
  import Modal from './Modal.svelte'

  // Confirms a forfeit: the whole team of the seat that gives up loses. See docs/RULES.md#leaving-a-game
  let { team, capacity, onclose } = $props()

  let open = $state(true)
  let error = $state('')

  async function forfeit () {
    const res = await request(EVENTS.GAME_FORFEIT, {})
    if (res.ok) open = false
    else error = res.error
  }
</script>

<Modal bind:open labelledby="forfeit-title" {onclose}>
  <h2 id="forfeit-title" class="animate-reveal! font-display">Desistir do jogo?</h2>
  <p>
    {capacity === 4 ? `A equipe ${team} inteira perde` : 'Você perde'} o jogo na hora e a vitória vai para a outra equipe.
    Isso fica no histórico como derrota.
  </p>
  <div class="flex flex-wrap gap-2">
    <button type="button" class="btn btn-danger" onclick={forfeit}>Desistir</button>
    <button type="button" class="btn" onclick={() => (open = false)}>Continuar jogando</button>
  </div>
  <p class="error" role="alert">{error}</p>
</Modal>
