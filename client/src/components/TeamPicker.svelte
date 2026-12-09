<script>
  import { EVENTS } from '../../../shared/events.js'
  import { TEAMS } from '../../../shared/constants.js'
  import { request } from '../lib/connection.js'

  let { view } = $props()

  let error = $state('')

  const slots = $derived(view.capacity / 2)
  const me = $derived(view.players.find(p => p.id === view.you))
  const outgoing = $derived(view.swap.outgoing)
  const members = team => view.players.filter(p => p.team === team)
  const nameOf = id => view.players.find(p => p.id === id)?.name

  async function send (event, payload) {
    const res = await request(event, payload)
    error = res.ok ? '' : res.error
  }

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
            {#if p.ready}<span class="muted">pronto</span>{/if}
            {#if p.team !== me.team}
              {#if outgoing?.to === p.id && outgoing.status === 'pending'}
                <span class="muted">aguardando resposta</span>
                <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP_CANCEL, {})}>Cancelar</button>
              {:else if outgoing?.to === p.id}
                <span role="status" class="text-sm text-rose-700">{p.name} recusou a troca</span>
                <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP_CANCEL, {})}>OK</button>
              {:else}
                <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_SWAP, { seatId: p.id })}>Pedir troca</button>
              {/if}
            {/if}
          </li>
        {/each}
        {#each Array(slots - members(team).length) as _, i (i)}
          <li class="muted flex items-center gap-2">
            Vaga livre
            {#if me.team !== team && i === 0}
              <button type="button" class="btn" onclick={() => send(EVENTS.ROOM_TEAM, { team })}>Entrar na equipe</button>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

<label class="flex items-center gap-2 text-sm">
  <input type="checkbox" class="size-4 accent-emerald-700" checked={me.ready} onchange={e => setReady(e.currentTarget)} />
  Pronto
</label>
<p class="muted">O jogo começa quando a sala encher e todos estiverem prontos.</p>
<p class="error" role="alert">{error}</p>
