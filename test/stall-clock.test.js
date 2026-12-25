import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import StallClock from '../server/StallClock.js'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

describe('StallClock', () => {
  test('expires after the duration, and not after stop', async () => {
    let expired = 0
    const running = new StallClock({ seatId: 'p1', durationMs: 30, maxPauseMs: 100, onExpire: () => expired++ })
    const stopped = new StallClock({ seatId: 'p2', durationMs: 30, maxPauseMs: 100, onExpire: () => expired++ })
    stopped.stop()
    await sleep(80)
    assert.equal(expired, 1)
    running.stop()
  })

  test('pause freezes the countdown and resume lets it run out', async () => {
    let expired = 0
    const clock = new StallClock({ seatId: 'p1', durationMs: 60, maxPauseMs: 500, onExpire: () => expired++ })
    await sleep(20)
    clock.pause('p2')
    const frozen = clock.remainingMs
    await sleep(100)
    assert.equal(expired, 0)
    assert.equal(clock.remainingMs, frozen)
    assert.deepEqual([clock.paused, clock.pausedBy], [true, 'p2'])
    clock.resume()
    await sleep(80)
    assert.equal(expired, 1)
  })

  test('a pause ends by itself at the cap, and a spent budget cannot pause again', async () => {
    let changes = 0
    const clock = new StallClock({ seatId: 'p1', durationMs: 500, maxPauseMs: 30, onExpire () {}, onChange: () => changes++ })
    clock.pause('p2')
    await sleep(80)
    assert.equal(clock.paused, false)
    assert.equal(changes, 1)
    assert.equal(clock.snapshot().pauseLeftMs, 0)
    assert.throws(() => clock.pause('p2'), /Pause limit/)
    clock.stop()
  })
})
