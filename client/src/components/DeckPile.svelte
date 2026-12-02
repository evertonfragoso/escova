<script>
  // Visual only: the stack shows how many cards are left. The count is written out next to it.
  let { count } = $props()

  const layers = $derived(Math.min(count, 4))
</script>

<div class="deck-column">
  <div class="pile" aria-hidden="true">
    {#each Array(layers) as _, i (i)}
      <span class="card back"></span>
    {/each}
  </div>
</div>
