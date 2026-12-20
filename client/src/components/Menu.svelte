<script>
  import Modal from './Modal.svelte'
  import AccountPanel from './AccountPanel.svelte'
  import DeckPicker from './DeckPicker.svelte'

  // Slide-in menu: account and preferences live here instead of cluttering the lobby
  let { open = $bindable(false), inRoom = false } = $props()
</script>

<Modal bind:open drawer labelledby="menu-title">
  <div class="flex h-full flex-col gap-6 overflow-y-auto p-6">
    <header class="flex items-center justify-between">
      <h2 id="menu-title" class="font-display">Menu</h2>
      <button
        type="button"
        aria-label="Fechar menu"
        onclick={() => (open = false)}
        class="grid size-10 place-items-center rounded-xl text-stone-500 transition hover:bg-stone-100 active:scale-95
          focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" class="size-5 fill-none stroke-current stroke-2">
          <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
        </svg>
      </button>
    </header>

    <section class="flex flex-col gap-3" aria-labelledby="menu-account">
      <h3 id="menu-account" class="text-xs tracking-widest text-stone-500 uppercase">Conta</h3>
      {#if inRoom}
        <p class="muted">Saia da sala para entrar em outra conta ou sair desta.</p>
      {:else}
        <AccountPanel />
      {/if}
    </section>

    <section class="flex flex-col gap-3" aria-labelledby="menu-prefs">
      <h3 id="menu-prefs" class="text-xs tracking-widest text-stone-500 uppercase">Preferências</h3>
      <DeckPicker />
    </section>
  </div>
</Modal>
