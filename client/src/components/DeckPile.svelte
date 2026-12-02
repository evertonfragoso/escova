<script>
  // Visual only: the stack shows how many cards are left. Screen readers get the count from the text.
  let { count } = $props()

  const layers = $derived(Math.min(count, 4))
</script>

<div class="flex items-center gap-4">
  <div class="pile" aria-hidden="true">
    {#each Array(layers) as _, i (i)}
      <span class="card back"></span>
    {/each}
  </div>
  <p class="muted">Monte: {count} cartas</p>
</div>
