<script>
  // Visual only. See docs/RULES.md#visibility
  let { count } = $props()

  const layers = $derived(Math.min(count, 4))
</script>

<div class="relative aspect-(--card_ratio) w-(--card_w) shrink-0 rounded-xl" aria-hidden="true">
  {#each Array(layers) as _, i (i)}
    <span class="card back absolute inset-0 m-0" style="translate: {i * 2}px {-i * 2}px"></span>
  {/each}
</div>
