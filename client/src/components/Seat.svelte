<script>
  import { motion } from '../lib/motion.js'

  // One chair on the rim of the table: who sits here, their cards and badges.
  // The seat on turn is lit and the others step back. See docs/DECISIONS.md#motion-follows-a-fixed-rulebook
  let { player, info, you = false, current = false, placement = '', index = 0 } = $props()

  const { receive } = motion
</script>

<li
  style="--i: {index}"
  aria-current={current ? 'step' : undefined}
  class={[
    'flex min-w-0 max-w-full animate-rise place-self-center items-center gap-2 rounded-2xl bg-stone-950/60 px-2 py-2 text-sm text-white sm:px-3',
    'ring-1 ring-white/15 backdrop-blur [animation-delay:calc(var(--i)*50ms)] transition duration-250 ease-move',
    'opacity-70 aria-[current=step]:-translate-y-0.5 aria-[current=step]:opacity-100 aria-[current=step]:ring-2 aria-[current=step]:ring-gold',
    !info.connected && 'opacity-40!',
    placement
  ]}
>
  <span
    aria-hidden="true"
    class="hidden size-8 shrink-0 place-items-center rounded-full font-bold sm:grid text-white uppercase ring-2 ring-white/20
      {player.team === 'A' ? 'bg-emerald-600' : 'bg-amber-600'}"
  >{player.name[0]}</span>
  <div class="flex min-w-0 flex-col gap-0.5">
    <p class="truncate font-semibold">
      {player.name}{you ? ' (Você)' : ''}
      {#if !info.connected}<span class="font-normal text-white/60">(desconectado)</span>{/if}
    </p>
    <p class="text-xs tracking-wide text-white/60 uppercase">Equipe {player.team}</p>
    {#if player.isBot}
      <p class="text-xs text-gold">Bot · {player.difficulty}</p>
    {/if}
    <p class="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
      <span class="inline-flex gap-0.5" role="img" aria-label="{player.handSize} cartas na mão">
        {#each Array(player.handSize) as _, k (k)}
          <i class="block h-4 w-3 rounded-[3px] bg-(image:--deck_back) bg-cover bg-center ring-1 ring-white/30"></i>
        {/each}
      </span>
      <span class="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap">
        {#key player.capturedCount}<span class="inline-block animate-pulse-ok">{player.capturedCount}</span>{/key}<span class="hidden sm:inline">capturadas</span>
      </span>
    </p>
    {#if player.escovas || player.hasSeteBelo}
      <p class="flex flex-wrap gap-1">
        {#each Array.from({ length: player.escovas }) as _, k (k)}
          <img src="/images/escova.png" alt="Escova" title="{player.escovas} Escovas" class="inline-block h-5 animate-pulse-ok" />
        {/each}
        {#if player.hasSeteBelo}
          <img src="/images/7belo.png" alt="Sete belo (7 de ouros)" title="Sete belo (7 de ouros)" class="inline-block h-5 animate-pulse-ok" />
        {/if}
      </p>
    {/if}
  </div>
  <!-- Captured cards land here: each one is the receiving half of the flight from the table, matched by card id.
       Every card stays mounted and fully opaque, because the flight measures the node it lands on. -->
  <div class="relative ml-auto aspect-(--card_ratio) w-5 shrink-0 sm:w-7" aria-hidden="true">
    {#each player.captured as c, i (c.id)}
      <span
        in:receive={{ key: c.id }}
        class="absolute size-full rounded-[3px] bg-(image:--deck_back) bg-cover shadow-sm ring-1 ring-black/40"
        style="left: {(i % 4) * 1.5}px; top: {-(i % 4) * 1.5}px"
      ></span>
    {/each}
  </div>
</li>
