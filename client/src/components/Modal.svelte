<script>
  // One native <dialog> for every overlay: centred box or right-hand drawer. Backdrop, focus trap and
  // Escape come free. See docs/DECISIONS.md#dialogs-use-the-native-dialog-element
  let { open = $bindable(true), drawer = false, dismissable = true, labelledby, onclose = () => {}, children } = $props()

  const EXIT_MS = 150 // the parent may unmount in onclose, so wait for the exit animation first

  let dialog = $state(null)

  $effect(() => {
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  })

  function closed () {
    open = false
    setTimeout(onclose, EXIT_MS)
  }

  // A click on the dialog itself is a click on its backdrop
  function backdropClick (event) {
    if (drawer && event.target === dialog) dialog.close()
  }
</script>

<!-- Display utilities sit behind open: so a closed dialog stays display:none. In 250 ms, out in 150 ms. -->
<dialog
  bind:this={dialog}
  aria-labelledby={labelledby}
  oncancel={e => { if (!dismissable) e.preventDefault() }}
  onclose={closed}
  onclick={backdropClick}
  class={[
    'text-stone-900 shadow-2xl transition-discrete duration-150 ease-exit open:duration-250 open:ease-enter',
    'backdrop:bg-emerald-950/0 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete',
    'backdrop:duration-150 backdrop:ease-exit open:backdrop:bg-emerald-950/65 open:backdrop:duration-250',
    'open:backdrop:ease-enter starting:open:backdrop:bg-emerald-950/0',
    drawer
      ? [
        'mr-0 ml-auto h-full max-h-none w-80 max-w-[85vw] translate-x-full overflow-hidden rounded-l-3xl bg-white p-0',
        'transition-[translate,display,overlay] open:translate-x-0 starting:open:translate-x-full'
      ]
      : [
        'm-auto w-[90%] max-w-2xl scale-95 flex-col gap-4 rounded-3xl bg-white p-6 opacity-0',
        'transition-[opacity,scale,display,overlay] open:flex open:scale-100 open:opacity-100',
        'starting:open:scale-95 starting:open:opacity-0',
        '*:animate-rise *:[animation-delay:.1s] [&>:nth-child(n+3)]:[animation-delay:.18s]'
      ]
  ]}
>
  {@render children()}
</dialog>
