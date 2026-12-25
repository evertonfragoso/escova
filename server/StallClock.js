// Countdown for the seat that is holding a public game up. Another player can pause it,
// but the total pause time is capped so a game cannot be frozen forever.
// See docs/DECISIONS.md#abandoned-games
export default class StallClock {
  #timer = null
  #pauseTimer = null
  #left
  #deadline = 0
  #pauseLeft
  #pausedAt = 0

  constructor ({ seatId, durationMs, maxPauseMs, onExpire, onChange = () => {}, now = Date.now }) {
    this.seatId = seatId
    this.onExpire = onExpire
    this.onChange = onChange
    this.now = now
    this.paused = false
    this.pausedBy = null
    this.#left = durationMs
    this.#pauseLeft = maxPauseMs
    this.#run()
  }

  get remainingMs () {
    return this.paused ? this.#left : Math.max(0, this.#deadline - this.now())
  }

  get pauseLeftMs () {
    const spent = this.paused ? this.now() - this.#pausedAt : 0
    return Math.max(0, this.#pauseLeft - spent)
  }

  pause (seatId) {
    if (this.paused) return
    if (this.#pauseLeft <= 0) throw new Error('Pause limit reached')

    this.#left = this.remainingMs
    clearTimeout(this.#timer)
    this.paused = true
    this.pausedBy = seatId
    this.#pausedAt = this.now()
    this.#pauseTimer = setTimeout(() => {
      this.#pauseLeft = 0
      this.#endPause()
      this.onChange()
    }, this.#pauseLeft)
    this.#pauseTimer.unref()
  }

  resume () {
    if (!this.paused) return
    this.#pauseLeft = Math.max(0, this.#pauseLeft - (this.now() - this.#pausedAt))
    this.#endPause()
  }

  stop () {
    clearTimeout(this.#timer)
    clearTimeout(this.#pauseTimer)
  }

  snapshot () {
    return {
      seatId: this.seatId,
      remainingMs: Math.round(this.remainingMs),
      paused: this.paused,
      pausedBy: this.pausedBy,
      pauseLeftMs: Math.round(this.pauseLeftMs)
    }
  }

  #endPause () {
    clearTimeout(this.#pauseTimer)
    this.paused = false
    this.pausedBy = null
    this.#run()
  }

  #run () {
    this.#deadline = this.now() + this.#left
    this.#timer = setTimeout(this.onExpire, this.#left)
    this.#timer.unref()
  }
}
