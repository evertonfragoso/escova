<script>
  // Visual only. See docs/RULES.md#visibility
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
