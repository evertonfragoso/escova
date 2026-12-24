<script>
  import { EVENTS } from '../../../shared/events.js'
  import {
    MAX_TARGET_SCORE,
    MIN_TARGET_SCORE,
    PLAYER_COUNTS,
    TARGET_SCORE,
    VISIBILITY
  } from '../../../shared/constants.js'
  import { request, publicRooms, leaveRoom, notice, account } from '../lib/connection.js'
  import { session } from '../lib/session.js'
  import TeamPicker from './TeamPicker.svelte'
  import TextField from './TextField.svelte'

  let { view = null } = $props()

  const VISIBILITY_LABELS = [
    [VISIBILITY.PRIVATE, 'Privada', 'só com o código'],
    [VISIBILITY.PUBLIC, 'Pública', 'aparece na lista']
  ]

  let name = $state('')
  let code = $state('')
  let error = $state('')
  let goal = $state(String(TARGET_SCORE)) // a text input holds strings
  let visibility = $state(VISIBILITY.PRIVATE)
  let copied = $state(false)

  const playerName = $derived($account?.username ?? name.trim())
  const goalNumber = $derived(Number(goal))
  const goalOk = $derived(Number.isInteger(goalNumber) && goalNumber >= MIN_TARGET_SCORE && goalNumber <= MAX_TARGET_SCORE)

  async function create (capacity) {
    const res = await request(EVENTS.ROOM_CREATE, { capacity, targetScore: goalNumber, visibility })
    if (!res.ok) return (error = res.error)
    code = res.roomId
    await join(res.roomId)
  }

  async function leave () {
    const res = await leaveRoom()
    if (!res.ok) error = res.error
  }

  async function join (roomId) {
    const res = await request(EVENTS.ROOM_JOIN, { roomId: roomId.trim(), name: playerName })
    if (!res.ok) return (error = res.error)
    error = ''
    notice.set('')
    session.save(roomId.trim(), res.playerId)
  }

  function submit (event) {
    event.preventDefault()
    join(code)
  }

  async function copyCode () {
    try {
      await navigator.clipboard.writeText(view.roomId)
    } catch {
      return // no clipboard permission: the code is on screen anyway
    }
    copied = true
    setTimeout(() => (copied = false), 1500)
  }

  async function toggleVisibility () {
    const next = view.visibility === VISIBILITY.PUBLIC ? VISIBILITY.PRIVATE : VISIBILITY.PUBLIC
    const res = await request(EVENTS.ROOM_VISIBILITY, { visibility: next })
    error = res.ok ? '' : res.error
  }
</script>

{#if $notice}
  <p role="status" class="animate-rise rounded-2xl bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber-200">{$notice}</p>
{/if}

{#if view && !view.started}
  <section class="panel flex flex-col gap-5" aria-labelledby="waiting-title">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h2 id="waiting-title" class="font-display">Aguardando jogadores</h2>
        <p class="muted flex items-center gap-2">
          <span class="flex gap-1" role="img" aria-label="{view.players.length} de {view.capacity} jogadores">
            {#each Array(view.capacity) as _, i (i)}
              <span class="size-2.5 rounded-full transition-colors duration-250 ease-move {i < view.players.length ? 'bg-emerald-600' : 'bg-stone-300'}"></span>
            {/each}
          </span>
          {view.players.length} de {view.capacity} · meta {view.targetScore} pontos ·
          {view.visibility === VISIBILITY.PUBLIC ? 'pública' : 'privada'}
          {#if view.isCreator}
            <button type="button" class="btn ml-1 px-2.5 py-1 text-xs" onclick={toggleVisibility}>
              Tornar {view.visibility === VISIBILITY.PUBLIC ? 'privada' : 'pública'}
            </button>
          {/if}
        </p>
      </div>
      <div class="flex items-center gap-3 rounded-2xl bg-emerald-950 py-2 pr-2 pl-4 text-sm text-white/70 ring-1 ring-gold/50">
        <p>Código da sala: <strong class="ml-1 font-mono text-2xl tracking-widest text-gold">{view.roomId}</strong></p>
        <button type="button" class="btn bg-white/10 hover:bg-white/20" onclick={copyCode}>
          {#key copied}<span class="inline-block animate-pulse-ok">{copied ? 'Copiado' : 'Copiar'}</span>{/key}
        </button>
      </div>
    </header>

    <TeamPicker {view} />

    <div><button type="button" class="btn" onclick={leave}>Sair da sala</button></div>
    <p class="error" role="alert">{error}</p>
  </section>
{:else}
  <section class="panel flex flex-wrap items-center gap-4" aria-label="Jogador">
    {#if $account}
      <span class="grid size-12 place-items-center rounded-full bg-emerald-700 text-xl font-bold text-white uppercase" aria-hidden="true">
        {$account.username[0]}
      </span>
      <p>Jogando como <span class="font-semibold">{$account.username}</span></p>
    {:else}
      <div class="w-full sm:max-w-xs">
        <TextField id="nickname" label="Seu nome" type="text" placeholder="Seu nome" maxlength="20" autocomplete="nickname" bind:value={name} />
      </div>
      <p class="muted max-w-sm">Entre numa conta pelo menu para guardar seu histórico.</p>
    {/if}
  </section>

  <div class="grid gap-4 lg:grid-cols-2">
    <section class="flex flex-col gap-5 rounded-3xl bg-emerald-900 p-5 text-white shadow-sm ring-1 ring-gold/50" aria-labelledby="new-room-title">
      <h2 id="new-room-title" class="font-display">Nova sala</h2>

      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 text-sm font-medium text-white/80">Visibilidade</legend>
        <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Visibilidade">
          {#each VISIBILITY_LABELS as [value, label, hint] (value)}
            <label class="cursor-pointer">
              <input type="radio" name="visibility" {value} bind:group={visibility} class="peer sr-only" />
              <span
                class="flex flex-col rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/10 transition peer-checked:bg-gold
                  peer-checked:text-emerald-950 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold"
              >
                <span class="font-semibold">{label}</span>
                <span class="text-xs opacity-70">{hint}</span>
              </span>
            </label>
          {/each}
        </div>
      </fieldset>

      <div class="text-white/80">
        <TextField
          id="target-goal"
          label="Pontos para vencer ({MIN_TARGET_SCORE} a {MAX_TARGET_SCORE})"
          type="number"
          step="1"
          min={MIN_TARGET_SCORE}
          max={MAX_TARGET_SCORE}
          bind:value={goal}
        />
      </div>

      <div class="grid grid-cols-2 gap-3">
        {#each PLAYER_COUNTS as n (n)}
          <button
            type="button"
            onclick={() => create(n)}
            disabled={!playerName || !goalOk}
            class="flex min-h-24 flex-col items-center justify-center gap-3 rounded-2xl bg-white px-4 py-4 text-sm font-bold
              tracking-wide text-emerald-950 uppercase shadow-lg transition hover:bg-gold active:scale-[0.97]
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold
              disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            <span class="flex gap-1.5" aria-hidden="true">
              {#each Array(n) as _, i (i)}<span class="size-3 rounded-full bg-emerald-700"></span>{/each}
            </span>
            Nova sala <br /> ({n} jogadores)
          </button>
        {/each}
      </div>
    </section>

    <div class="flex flex-col gap-4">
      <section class="panel flex flex-col gap-4" aria-labelledby="join-title">
        <h2 id="join-title" class="font-display">Entrar com código</h2>
        <form class="flex items-end gap-3" onsubmit={submit}>
          <div class="min-w-0 grow">
            <TextField id="room-code" label="Código da sala" type="text" placeholder="Código da sala" bind:value={code} />
          </div>
          <button type="submit" class="btn" disabled={!playerName || !code.trim()}>Entrar</button>
        </form>
      </section>

      <section class="panel flex flex-col gap-3" aria-labelledby="public-rooms-title">
        <h2 id="public-rooms-title" class="font-display">Salas públicas</h2>
        {#if $publicRooms.length}
          <ul class="m-0 flex list-none flex-col gap-2 p-0">
            {#each $publicRooms as r, i (r.id)}
              <li
                style="--i: {i}"
                class="flex animate-rise flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/70 px-3 py-2
                  text-sm [animation-delay:calc(var(--i)*50ms)]"
              >
                <span class="flex items-center gap-3">
                  <span class="grid size-9 place-items-center rounded-full bg-emerald-700 font-bold text-white uppercase" aria-hidden="true">{r.host[0]}</span>
                  <span class="flex flex-col">
                    <span class="font-semibold">{r.host}</span>
                    <span class="muted">{r.players}/{r.capacity} jogadores · meta {r.targetScore}</span>
                  </span>
                </span>
                <button type="button" class="btn" disabled={!playerName} onclick={() => join(r.id)}>Participar</button>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="muted rounded-2xl border border-dashed border-stone-300 px-4 py-6 text-center">Nenhuma sala pública no momento.</p>
        {/if}
      </section>
    </div>
  </div>

  <p class="error" role="alert">{error}</p>
{/if}
