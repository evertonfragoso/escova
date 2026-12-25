import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Motion } from '../client/src/lib/motion.js'

test('a card reused while its outro is active becomes interactive again', () => {
  const motion = new Motion({ reduced: () => true })
  const card = { inert: false }

  motion.send(card, { key: '7-diamonds' })()
  assert.equal(card.inert, true)

  motion.receive(card, { key: '7-diamonds' })()
  assert.equal(card.inert, false)
})
