<script>
  import { EVENTS } from '../../../shared/events.js'
  import { BOT_DIFFICULTIES, TEAMS } from '../../../shared/constants.js'
  import { request } from '../lib/connection.js'
  import Select from './Select.svelte'

  let { view } = $props()

  let error = $state('')
  let difficulties = $state({})

  const DIFFICULTY_LABELS = { easy: 'Fácil', normal: 'Normal', hard: 'Difícil' }
  const difficultyOptions = BOT_DIFFICULTIES.map(level => ({ value: level, label: DIFFICULTY_LABELS[level] }))

  const slotKey = (team, i) => `${team}-${i}`
  const difficultyFor = (team, i) => difficulties[slotKey(team, i)] ?? 'normal'
  const setDifficulty = (team, i, level) => { difficulties[slotKey(team, i)] = level }

  const slots = $derived(view.capacity / 2)
  const me = $derived(view.players.find(p => p.id === view.you))
  const isCreator = $derived(view.isCreator)
  const outgoing = $derived(view.swap.outgoing)
  const members = team => view.players.filter(p => p.team === team)
  const nameOf = id => view.players.find(p => p.id === id)?.name

  async function send (event, payload) {
    const res = await request(event, payload)
    error = res.ok ? '' : res.error
  }

  async function addBot (team, i) { await send(EVENTS.ROOM_BOT_ADD, { team, difficulty: difficultyFor(team, i) }) }
  async function removeBot (seatId) { await send(EVENTS.ROOM_BOT_REMOVE, { seatId }) }

  async function setReady (box) {
    const res = await request(EVENTS.ROOM_READY, { ready: box.checked })
    error = res.ok ? '' : res.error
    if (!res.ok) box.checked = me.ready
  }
</script>

{#each view.swap.incoming as from (from)}
  <p role="status" class="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm ring-1 ring-amber-200">
    {nameOf(from)} quer trocar de equipe com você.
    <button type="button" class="btn btn-primary" onclick={() => send(EVENTS.ROOM_SWAP_REPLY, { seatId: from, accept: true })}>Aceitar</button>
    <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP_REPLY, { seatId: from, accept: false })}>Recusar</button>
  </p>
{/each}

<div class="grid gap-3 sm:grid-cols-2">
  {#each TEAMS as team (team)}
    <section class="rounded-xl border border-stone-300 p-3" aria-labelledby="team-{team}">
      <h3 id="team-{team}" class="mb-2">Equipe {team}</h3>
      <ul class="m-0 flex list-none flex-col gap-2 p-0">
        {#each members(team) as p (p.id)}
          <li class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{p.name}{p.id === view.you ? ' (Você)' : ''}</span>
            {#if p.ready}
              <!-- <span class="muted inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-sm font-medium">
              pronto! -->
              <!-- TODO: Decide which to use: text above or icon bellow -->
              <span class="muted text-emerald-800">
                <svg class="size-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M7.5 12.5l3 3L16.5 8.5"></path>
                </svg>
              </span>
            {/if}
            {#if !p.isBot && p.team !== me.team}
              <div class="ml-auto">
                {#if outgoing?.to === p.id && outgoing.status === 'pending'}
                  <span class="muted">aguardando resposta</span>
                  <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP_CANCEL, {})}>Cancelar</button>
                {:else if outgoing?.to === p.id}
                  <span role="status" class="text-sm text-rose-700">{p.name} recusou a troca</span>
                  <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP_CANCEL, {})}>OK</button>
                {:else}
                  <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP, { seatId: p.id })}>Pedir troca</button>
                {/if}
              </div>
            {/if}
            {#if p.isBot}
              <div class="ml-auto">
                <span class="muted">Bot · {DIFFICULTY_LABELS[p.difficulty]}</span>
                {#if isCreator}
                  <button type="button" class="btn btn-sm" onclick={() => removeBot(p.id)}>Remover bot</button>
                {/if}
              </div>
            {/if}
          </li>
        {/each}
        {#each Array(slots - members(team).length) as _, i (i)}
          <li class="muted flex flex-wrap items-center gap-2">
            Vaga livre
            <div class="ml-auto flex items-center gap-2">
              {#if isCreator}
                <div class="w-32 text-stone-900">
                  <Select
                    label="Dificuldade"
                    srOnlyLabel
                    small
                    options={difficultyOptions}
                    value={difficultyFor(team, i)}
                    onchange={level => setDifficulty(team, i, level)}
                  />
                </div>
                <button type="button" class="btn btn-sm" onclick={() => addBot(team, i)}>Adicionar bot</button>
              {:else if me.team !== team && i === 0}
                <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_TEAM, { team })}>Entrar na equipe</button>
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

{#if !me.isBot}
  <label class="flex items-center gap-2 text-sm">
    <input type="checkbox" class="switch" checked={me.ready} onchange={e => setReady(e.currentTarget)} />
    Pronto
  </label>
{/if}
<p class="muted">O jogo começa quando a sala encher e todos estiverem prontos.</p>
<p class="error" role="alert">{error}</p>
