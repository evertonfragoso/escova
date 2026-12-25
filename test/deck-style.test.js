import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { DeckStyle } from '../client/src/lib/deckStyle.js'

const fakeStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial))
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), data }
}

describe('DeckStyle', () => {
  test('defaults to french and tags the root', () => {
    const root = { dataset: {} }
    const deck = new DeckStyle({ storage: fakeStorage(), root })
    assert.equal(deck.current, 'french')
    assert.equal(root.dataset.deck, 'french')
  })

  test('restores a saved style; ignores an unknown one', () => {
    assert.equal(new DeckStyle({ storage: fakeStorage({ 'escova.deck': 'spanish' }), root: { dataset: {} } }).current, 'spanish')
    assert.equal(new DeckStyle({ storage: fakeStorage({ 'escova.deck': 'klingon' }), root: { dataset: {} } }).current, 'french')
  })

  test('set persists, updates the root, and rejects unknown styles', () => {
    const storage = fakeStorage()
    const root = { dataset: {} }
    const deck = new DeckStyle({ storage, root })
    deck.set('spanish')
    assert.equal(root.dataset.deck, 'spanish')
    assert.equal(storage.data.get('escova.deck'), 'spanish')
    deck.set('klingon')
    assert.equal(deck.current, 'spanish')
  })

  test('works with no storage and no document', () => {
    const deck = new DeckStyle({ storage: null, root: null })
    deck.set('spanish')
    assert.equal(deck.current, 'spanish')
  })
})
