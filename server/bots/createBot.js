import EasyBot from './EasyBot.js'
import NormalBot from './NormalBot.js'
import HardBot from './HardBot.js'

const BOT_CLASSES = {
  easy: EasyBot,
  normal: NormalBot,
  hard: HardBot
}

export default function createBot (id, name, team, difficulty, rng = Math.random) {
  const BotClass = BOT_CLASSES[difficulty]
  if (!BotClass) throw new Error(`Invalid bot difficulty: ${difficulty}`)

  return new BotClass(id, name, team, difficulty, rng)
}
