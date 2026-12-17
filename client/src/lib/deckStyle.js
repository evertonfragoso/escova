import { get, writable } from 'svelte/store'
import { DECK_STYLES, DEFAULT_DECK_STYLE } from '../../../shared/constants.js'

const KEY = 'escova.deck'

// Reading localStorage can throw (blocked storage), so never touch it unguarded
function browserStorage () { try { return globalThis.localStorage } catch { return null } }

// Which card art this browser uses. Works as a Svelte store ($deckStyle) and keeps
// <html data-deck="..."> in sync, which the CSS reads. Storage and root are injectable for tests.
// See docs/DECISIONS.md#deck-style-is-a-client-preference
export class DeckStyle {
  #store
  #storage
  #root

  static isValid (style) { return DECK_STYLES.includes(style) }

  constructor ({ storage = browserStorage(), root = globalThis.document?.documentElement } = {}) {
    this.#storage = storage
    this.#root = root
    this.#store = writable(this.#restore())
    this.#store.subscribe(style => this.#apply(style))
  }

  subscribe (run) { return this.#store.subscribe(run) }

  get current () { return get(this.#store) }

  set (style) {
    if (!DeckStyle.isValid(style)) return
    this.#store.set(style)
    this.#persist(style)
  }

  #restore () {
    try {
      const saved = this.#storage?.getItem(KEY)
      return DeckStyle.isValid(saved) ? saved : DEFAULT_DECK_STYLE
    } catch {
      return DEFAULT_DECK_STYLE
    }
  }

  #persist (style) {
    try { this.#storage?.setItem(KEY, style) } catch { /* private mode: the choice lasts until reload */ }
  }

  #apply (style) { if (this.#root) this.#root.dataset.deck = style }
}

export const deckStyle = new DeckStyle()
