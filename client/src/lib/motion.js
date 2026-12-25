import { crossfade } from 'svelte/transition'
import { cubicIn, cubicInOut, cubicOut } from 'svelte/easing'
import { motionScale } from './view.js'

// Card flights between hand, table and captured piles. The same element moves, it is not swapped.
// See docs/DECISIONS.md#motion-follows-a-fixed-rulebook
const ENTER_MS = 300 // Doherty threshold: every move stays well under 400 ms
const EXIT_RATIO = 0.7 // exits are shorter than entrances
const ARC_PX = 36 // flights bend upward instead of running in a straight line
const DROP_PX = 28 // a card with no sender (opponent plays, deals) drops in from above

export class Motion {
  plays = 0

  constructor ({ reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches } = {}) {
    this.reduced = reduced
    const [send, receive] = crossfade({
      duration: distance => this.ms(Math.min(ENTER_MS, 140 + Math.sqrt(distance) * 8)),
      easing: cubicInOut,
      fallback: (node, params, intro) => this.#fallback(params, intro)
    })
    this.send = this.#wrap(send, true)
    this.receive = this.#wrap(receive, false)
  }

  // The more the player has played, the less everything animates
  ms (base) { return Math.round(base * motionScale(this.plays)) }

  tick () { this.plays++ }

  #fallback (params, intro) {
    return {
      delay: params.delay ?? 0,
      duration: this.ms(intro ? 240 : 160),
      easing: intro ? cubicOut : cubicIn,
      arc: false,
      css: (t, u) => `opacity:${t};transform:translateY(${intro ? -u * DROP_PX : 0}px) scale(${0.92 + 0.08 * t})`
    }
  }

  // Adds the arc, the shorter exit and reduced-motion support to a crossfade half
  #wrap (transition, leaving) {
    return (node, params) => {
      const start = transition(node, params)
      return () => {
        // A card id can return in a later round before its previous outro finishes.
        node.inert = leaving
        const cfg = start()
        if (!cfg) return cfg
        if (this.reduced()) return { ...cfg, delay: 0, duration: 0 }
        const duration = leaving ? Math.round(cfg.duration * EXIT_RATIO) : cfg.duration
        if (cfg.arc === false) return { ...cfg, duration }
        return { ...cfg, duration, css: (t, u) => `${cfg.css(t, u)};translate:0 ${-Math.sin(Math.PI * u) * ARC_PX}px` }
      }
    }
  }
}

export const motion = new Motion()
