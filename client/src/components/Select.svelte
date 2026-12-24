<script>
  // A listbox dropdown (the "select-only combobox" pattern): the native <select> cannot be styled or animated.
  // Opens in 250 ms from scale 0.95 and closes faster, rows stagger in. See docs/DECISIONS.md#motion-follows-a-fixed-rulebook
  let { label, options, value, onchange, srOnlyLabel, small } = $props()

  const id = $props.id()

  let root = $state(null)
  let button = $state(null)
  let open = $state(false)
  let active = $state(0)

  const selected = $derived(options.find(o => o.value === value))

  function show () {
    active = Math.max(0, options.findIndex(o => o.value === value))
    open = true
  }

  function pick (option) {
    onchange(option.value)
    open = false
    button.focus()
  }

  function move (step) {
    active = (active + step + options.length) % options.length
  }

  function keydown (event) {
    const actions = {
      ArrowDown: () => (open ? move(1) : show()),
      ArrowUp: () => (open ? move(-1) : show()),
      Home: () => open && (active = 0),
      End: () => open && (active = options.length - 1),
      Enter: () => (open ? pick(options[active]) : show()),
      ' ': () => (open ? pick(options[active]) : show()),
      Tab: () => { open = false }
    }
    // Escape only belongs to the list while it is open; otherwise it must reach the surrounding dialog
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      open = false
      return
    }
    const action = actions[event.key]
    if (!action) return
    if (event.key !== 'Tab') event.preventDefault()
    action()
  }
</script>

<svelte:window onclick={e => { if (open && !root.contains(e.target)) open = false }} />

<div class="relative flex flex-col gap-1" bind:this={root}>
  <label id="{id}-label" for="{id}-select" class="text-sm font-medium {srOnlyLabel ? 'sr-only' : ''}">{label}</label>

  <button
    id="{id}-select"
    type="button"
    role="combobox"
    bind:this={button}
    aria-labelledby="{id}-label {id}-value"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls="{id}-list"
    aria-activedescendant={open ? `${id}-${active}` : undefined}
    onclick={() => (open ? (open = false) : show())}
    onkeydown={keydown}
    class="group flex w-full items-center justify-between gap-3 rounded-xl border border-stone-300 bg-white
      {small ? 'px-2 py-0.5 text-sm' : 'px-3 py-2 text-base'}
      text-left shadow-xs transition hover:border-stone-400 aria-expanded:border-emerald-600
      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
  >
    <span id="{id}-value">{selected?.label}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true"
      class="size-4 fill-none stroke-stone-500 stroke-2 transition-transform duration-250 ease-move group-aria-expanded:rotate-180">
      <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>

  <ul
    id="{id}-list"
    role="listbox"
    aria-labelledby="{id}-label"
    data-open={open ? '' : undefined}
    class="group/list invisible absolute inset-x-0 top-full z-20 mt-2 origin-top scale-95 rounded-xl bg-white p-1 opacity-0
      shadow-xl ring-1 ring-stone-900/10 transition-[opacity,scale,visibility] duration-150 ease-exit
      data-open:visible data-open:scale-100 data-open:opacity-100 data-open:duration-250 data-open:ease-enter"
  >
    {#each options as option, i (option.value)}
      <!-- Keyboard use goes through the combobox button above, so the options need no key handler -->
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <li
        id="{id}-{i}"
        role="option"
        aria-selected={option.value === value}
        data-active={i === active ? '' : undefined}
        style="--i: {i}"
        onclick={() => pick(option)}
        onpointerenter={() => (active = i)}
        class="flex translate-y-1 cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm opacity-0
          transition-[opacity,translate] duration-250 ease-enter aria-selected:font-semibold data-active:bg-emerald-50
          group-data-open/list:translate-y-0 group-data-open/list:opacity-100
          group-data-open/list:delay-[calc(var(--i)*40ms)]"
      >
        {option.label}
        {#if option.value === value}
          <svg viewBox="0 0 24 24" aria-hidden="true" class="size-4 fill-none stroke-emerald-700 stroke-[2.5]">
            <path d="m5 12.5 4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        {/if}
      </li>
    {/each}
  </ul>
</div>
