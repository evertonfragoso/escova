<script>
  // A labelled text input. Extra attributes (placeholder, maxlength, type, autocomplete...) go to the input.
  let { label, value = $bindable(''), ...rest } = $props()
</script>

<label class="flex flex-col gap-1 text-sm font-medium">
  {label}
  <input
    class="w-full min-w-0 rounded-xl border border-stone-300 bg-white px-3 py-2 text-base font-normal text-stone-900 shadow-xs transition
      focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
    bind:value
    {...rest}
  />
</label>
