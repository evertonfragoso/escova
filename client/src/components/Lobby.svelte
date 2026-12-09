<script>
  import { EVENTS } from '../../../shared/events.js'
  import {
    MAX_TARGET_SCORE,
    MIN_TARGET_SCORE,
    PLAYER_COUNTS,
    TARGET_SCORE,
    VISIBILITY
  } from '../../../shared/constants.js'
  import { request, publicRooms, leaveRoom } from '../lib/connection.js'
  import { session } from '../lib/session.js'
  import { notice } from '../lib/connection.js'
  import TeamPicker from './TeamPicker.svelte'

  let { view = null } = $props()

  let name = $state('')
  let code = $state('')
  let error = $state('')
  let goal = $state(TARGET_SCORE)

  let visibility = $state(VISIBILITY.PRIVATE)

  const goalOk = $derived(Number.isInteger(goal) && goal >= MIN_TARGET_SCORE && goal <= MAX_TARGET_SCORE)

  async function create (capacity) {
    const res = await request(EVENTS.ROOM_CREATE, { capacity, targetScore: goal, visibility })
    if (!res.ok) return (error = res.error)
    code = res.roomId
    await join(res.roomId)
  }

  async function leave () {
    const res = await leaveRoom()
    if (!res.ok) error = res.error
  }

  async function join (roomId) {
    const res = await request(EVENTS.ROOM_JOIN, { roomId: roomId.trim(), name: name.trim() })
    if (!res.ok) return (error = res.error)
    error = ''
    notice.set('')
    session.save(roomId.trim(), res.playerId)
  }

  function submit (event) {
    event.preventDefault()
    join(code)
  }
</script>

{#if $notice}
  <p role="status" class="rounded-xl bg-amber-50 px-3 py-2 text-sm ring-1 ring-amber-200">{$notice}</p>
{/if}

{#if view && !view.started}
  <section class="panel flex flex-col gap-3" aria-labelledby="waiting-title">
    <h2 id="waiting-title">Aguardando jogadores</h2>
    <p>Código da sala: <strong class="font-mono text-lg">{view.roomId}</strong></p>
    <p class="muted">{view.players.length} de {view.capacity}. Meta: {view.targetScore} pontos.</p>
    <!-- <ol class="seats" aria-label="Jogadores na sala">
      {#each view.players as p (p.id)}
        <li aria-current={p.id === view.you ? 'true' : undefined}>{p.name}</li>
      {/each}
    </ol> -->
    <TeamPicker {view} />
    <div><button type="button" class="btn" onclick={leave}>Sair da sala</button></div>
    <p class="error" role="alert">{error}</p>
  </section>
{:else}
  <section class="panel flex flex-col gap-5" aria-labelledby="lobby-title">
    <h2 id="lobby-title">Jogar</h2>

    <fieldset class="flex flex-col gap-2">
      <legend class="muted mb-2">Nova sala</legend>
      <label class="flex flex-col gap-1 text-sm font-medium">
        Pontos para vencer ({MIN_TARGET_SCORE} a {MAX_TARGET_SCORE})
        <input
          type="number" step="1" min={MIN_TARGET_SCORE} max={MAX_TARGET_SCORE}
          class="w-28 rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none"
          bind:value={goal}
        />
      </label>

      <div class="flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="Visibilidade">
        {#each [[VISIBILITY.PRIVATE, 'Privada (só com o código)'], [VISIBILITY.PUBLIC, 'Pública (aparece na lista)']] as [value, label] (value)}
          <label class="flex items-center gap-2">
            <input type="radio" name="visibility" {value} bind:group={visibility} class="accent-emerald-700" />
            {label}
          </label>
        {/each}
      </div>

      <div class="flex flex-wrap gap-2">
        {#each PLAYER_COUNTS as n (n)}
          <button type="button" class="btn btn-primary" onclick={() => create(n)} disabled={!name.trim() || !goalOk}>
            Nova sala ({n} jogadores)
          </button>
        {/each}
      </div>
    </fieldset>

    <form class="flex flex-wrap items-end gap-3" onsubmit={submit}>
      <label class="flex flex-col gap-1 text-sm font-medium">
        Seu nome
        <input
          type="text"
          placeholder="Seu nome"
          maxlength="20"
          autocomplete="nickname"
          class="rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none"
          bind:value={name}
        />
      </label>

      <label class="flex flex-col gap-1 text-sm font-medium">
        Código da sala
        <input
          type="text"
          placeholder="Código da sala"
          class="rounded-xl border border-stone-300 px-3 py-2 text-base focus:border-emerald-600 focus:outline-none"
          bind:value={code}
        />
      </label>
      <button type="submit" class="btn" disabled={!name.trim() || !code.trim()}>Entrar</button>
    </form>

    <section class="flex flex-col gap-2" aria-labelledby="public-rooms-title">
      <h3 id="public-rooms-title">Salas públicas</h3>
      {#if $publicRooms.length}
        <ul class="m-0 flex list-none flex-col gap-2 p-0">
          {#each $publicRooms as r (r.id)}
            <li class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-300 px-3 py-2 text-sm">
              <span><strong>{r.host}</strong> · {r.players}/{r.capacity} jogadores · meta {r.targetScore}</span>
              <button type="button" class="btn" disabled={!name.trim()} onclick={() => join(r.id)}>Participar</button>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="muted">Nenhuma sala pública no momento.</p>
      {/if}
    </section>

    <p class="error" role="alert">{error}</p>
  </section>
{/if}
