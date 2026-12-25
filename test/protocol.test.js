import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  createRoomSchema,
  credentialsSchema,
  loginSchema,
  pauseSchema,
  playSchema,
  preferencesSchema,
  readySchema,
  swapReplySchema,
  swapSchema,
  teamSchema
} from '../shared/protocol.js'
import { PLAYER_COUNTS, DECK_SIZE } from '../shared/constants.js'

describe('protocol schemas use shared constants', () => {
  test('room capacity accepts exactly PLAYER_COUNTS', () => {
    for (const n of PLAYER_COUNTS) {
      assert.equal(createRoomSchema.safeParse({ capacity: n }).success, true)
    }
    assert.equal(createRoomSchema.safeParse({ capacity: 3 }).success, false)
  })

  test('play accepts a capture of more than 3 table cards', () => {
    const ids = Array.from({ length: 5 }, (_, i) => `r${i}-clubs`)
    assert.equal(playSchema.safeParse({ cardId: 'Q-clubs', tableCardIds: ids }).success, true)
  })

  test('play rejects more table cards than the deck holds', () => {
    const ids = Array.from({ length: DECK_SIZE + 1 }, (_, i) => `r${i}-clubs`)
    assert.equal(playSchema.safeParse({ cardId: 'Q-clubs', tableCardIds: ids }).success, false)
  })

  test('targetScore: default 11, integers 11 to 99 only', () => {
    assert.equal(createRoomSchema.parse({ capacity: 2 }).targetScore, 11)
    for (const ok of [11, 15, 99]) {
      assert.equal(createRoomSchema.safeParse({ capacity: 2, targetScore: ok }).success, true)
    }
    for (const bad of [10, 100, 12.5, '15']) {
      assert.equal(createRoomSchema.safeParse({ capacity: 2, targetScore: bad }).success, false)
    }
  })

  test('visibility: defaults to private, accepts public or private only', () => {
    assert.equal(createRoomSchema.parse({ capacity: 2 }).visibility, 'private')
    assert.equal(createRoomSchema.safeParse({ capacity: 2, visibility: 'public' }).success, true)
    assert.equal(createRoomSchema.safeParse({ capacity: 2, visibility: 'secret' }).success, false)
  })

  test('pause needs a boolean', () => {
    assert.equal(pauseSchema.safeParse({ paused: true }).success, true)
    assert.equal(pauseSchema.safeParse({ paused: 'yes' }).success, false)
  })

  test('lobby payloads: team, ready and swap', () => {
    assert.equal(teamSchema.safeParse({ team: 'A' }).success, true)
    assert.equal(teamSchema.safeParse({ team: 'C' }).success, false)
    assert.equal(readySchema.safeParse({ ready: 'yes' }).success, false)
    assert.equal(swapSchema.safeParse({ seatId: 'p2' }).success, true)
    assert.equal(swapReplySchema.safeParse({ seatId: 'p2' }).success, false)
  })

  test('account payloads: username and password rules', () => {
    const ok = { username: 'Ana_1', password: 'correct horse' }
    assert.equal(credentialsSchema.safeParse(ok).success, true)
    assert.equal(credentialsSchema.safeParse({ ...ok, username: 'ab' }).success, false)
    assert.equal(credentialsSchema.safeParse({ ...ok, username: 'a b c' }).success, false)
    assert.equal(credentialsSchema.safeParse({ ...ok, password: 'short' }).success, false)
    assert.equal(loginSchema.safeParse({ username: 'x', password: 'y' }).success, true)
  })

  test('preferences: a patch may carry any known key, and only valid values', () => {
    assert.equal(preferencesSchema.safeParse({}).success, true)
    assert.equal(preferencesSchema.safeParse({ deckStyle: 'spanish' }).success, true)
    assert.equal(preferencesSchema.safeParse({ deckStyle: 'klingon' }).success, false)
  })
})

describe('abandon vote payload', () => {
  test('needs a boolean', async () => {
    const { abandonVoteSchema } = await import('../shared/protocol.js')
    assert.equal(abandonVoteSchema.safeParse({ agree: true }).success, true)
    assert.equal(abandonVoteSchema.safeParse({ agree: 'yes' }).success, false)
  })
})
