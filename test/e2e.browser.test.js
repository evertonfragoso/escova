// Real-browser tests. Opt-in: set CHROME_PATH to a Chromium-based binary and run `npm run test:e2e`.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from '../server/index.js'
import RoomManager from '../server/RoomManager.js'

const CHROME = process.env.CHROME_PATH
const skip = CHROME ? false : 'set CHROME_PATH to run'

const { server, io } = createServer({ rooms: new RoomManager({ graceMs: 60_000 }) })
let base
let browser

before(async () => {
  await new Promise(resolve => server.listen(0, resolve))
  base = `http://localhost:${server.address().port}`
  if (!skip) browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })
})

after(async () => {
  await browser?.close()
  io.close()
  server.close()
})

// Every page records JS errors and failed HTTP responses, so a 404 fails the test
async function openPage (ctx) {
  const page = await ctx.newPage()
  page.problems = []
  page.on('pageerror', e => page.problems.push(`js: ${e.message}`))
  page.on('console', m => { if (m.type() === 'error') page.problems.push(`console: ${m.text()}`) })
  page.on('response', r => { if (r.status() >= 400) page.problems.push(`http ${r.status()}: ${r.url()}`) })
  await page.goto(base)
  return page
}

const myTurnLabel = page => page.locator('p[role="status"]', { hasText: /^\s*Sua vez/ })
const ready = page => page.getByRole('checkbox', { name: 'Pronto' }).click()

// Returns the page whose turn it is, after the board has rendered
async function pageOnTurn (pages) {
  for (let i = 0; i < 100; i++) {
    for (const p of pages) {
      if (await myTurnLabel(p).count()) return p
    }
    await new Promise(resolve => setTimeout(resolve, 50))
  }
  throw new Error('no page is on turn')
}

async function createRoom (host, name, capacity) {
  await host.locator('input[placeholder="Seu nome"]').fill(name)
  await host.getByRole('button', { name: `Nova sala (${capacity} jogadores)` }).click()
  await host.locator('text=Código da sala').waitFor()
  return (await host.locator('strong').first().textContent()).trim()
}

async function joinRoom (page, code, name) {
  await page.locator('input[placeholder="Código da sala"]').fill(code)
  await page.locator('input[placeholder="Seu nome"]').fill(name)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

test('2 players: join, play, reload and reconnect with no 404 or JS errors', { skip, timeout: 60_000 }, async () => {
  const a = await openPage(await browser.newContext())
  const b = await openPage(await browser.newContext())
  const code = await createRoom(a, 'Ana', 2)
  await joinRoom(b, code, 'Bruno')
  await ready(a)
  await ready(b)

  await a.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })
  await b.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })

  // Card art comes from local files
  const bg = await a.locator('.hand-area .card').first().evaluate(el => window.getComputedStyle(el).backgroundImage)
  assert.match(bg, /\/images\/cards_sheet\.png/)

  // Selecting a hand card counts toward the sum
  const onTurn = await pageOnTurn([a, b])
  await onTurn.locator('.hand-area .card').first().click()
  assert.notEqual(await onTurn.locator('output').textContent(), 'Soma: 0')
  await onTurn.getByRole('button', { name: 'Descartar' }).click()

  // Wait for the server state that includes the discard. Table and hand arrive
  // in the same message, so a 5th table card means A's hand is already updated.
  await a.locator('.table-cards .card').nth(4).waitFor({ timeout: 10_000 })

  // A card that was just played stays in the DOM, inert, until its exit animation ends. Do not count it.
  await a.locator('.hand-area [inert]').waitFor({ state: 'detached', timeout: 10_000 })

  // A reloads: the same seat and hand come back
  const handBefore = await a.locator('.hand-area .card').count()
  await a.reload()
  await a.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })
  assert.equal(await a.locator('.hand-area .card').count(), handBefore)

  assert.deepEqual(a.problems, [], `page A: ${a.problems.join(' | ')}`)
  assert.deepEqual(b.problems, [], `page B: ${b.problems.join(' | ')}`)
})

test('2 players: a full round of discards ends with the round-over dialog', { skip, timeout: 120_000 }, async () => {
  const a = await openPage(await browser.newContext())
  const b = await openPage(await browser.newContext())
  const code = await createRoom(a, 'Ana', 2)
  await joinRoom(b, code, 'Bruno')
  await ready(a)
  await ready(b)

  await a.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })

  assert.ok(await a.locator('.card.back').count() >= 1, 'deck pile is shown')

  // 36 plays end a round. Discards never capture, so the round ends with 0 points each
  const PLAYS = 36
  for (let plays = 0; plays < PLAYS; plays++) {
    const dialogOpen = await a.locator('dialog[open]').count() + await b.locator('dialog[open]').count()
    assert.equal(dialogOpen, 0, `round ended early, after ${plays} plays`)

    const onTurn = await pageOnTurn([a, b])
    await onTurn.locator('.hand-area .card').first().click()
    await onTurn.getByRole('button', { name: 'Descartar' }).click()

    // The ack comes after the state broadcast; the client clears the selection on ack.
    // True after every play, including the last one (where the same seat is up again).
    await onTurn.locator('button:disabled', { hasText: 'Descartar' }).waitFor()
  }

  const page = a
  const title = page.locator('dialog[open] h2')
  await title.waitFor({ timeout: 10_000 })
  assert.match(await title.textContent(), /Fim da rodada/)
  // The dialog must sit in the middle of the viewport, not at the top-left corner
  const box = await page.locator('dialog[open]').boundingBox()
  const view = page.viewportSize()
  assert.ok(Math.abs(box.x + box.width / 2 - view.width / 2) < 4, 'dialog is not horizontally centred')
  assert.ok(Math.abs(box.y + box.height / 2 - view.height / 2) < 4, 'dialog is not vertically centred')

  // 2-player round dialog lists the two players by name, with no team totals
  const names = await page.locator('dialog[open] tbody th').allTextContents()
  assert.deepEqual(names.sort(), ['Ana', 'Bruno'])
  assert.equal(await page.locator('dialog[open] tfoot').count(), 0)

  assert.deepEqual(a.problems, [], `page A: ${a.problems.join(' | ')}`)
  assert.deepEqual(b.problems, [], `page B: ${b.problems.join(' | ')}`)
})

test('4 players: all four join, seats show teams A and B, and only one seat is on turn', { skip, timeout: 60_000 }, async () => {
  const pages = []
  for (let i = 0; i < 4; i++) pages.push(await openPage(await browser.newContext()))
  const code = await createRoom(pages[0], 'P1', 4)
  for (let i = 1; i < 4; i++) await joinRoom(pages[i], code, `P${i + 1}`)

  for (const p of pages) await ready(p)
  for (const p of pages) await p.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })

  const seats = pages[0].locator('ol[aria-label="Jogadores"] li')
  assert.equal(await seats.count(), 4)
  const teams = await seats.evaluateAll(lis => lis.map(li => li.textContent.match(/Equipe ([AB])/)?.[1]))
  assert.deepEqual(teams, ['A', 'B', 'A', 'B'])
  assert.equal(await pages[0].locator('ol[aria-label="Jogadores"] li[aria-current="step"]').count(), 1)

  for (const p of pages) assert.deepEqual(p.problems, [], `page: ${p.problems.join(' | ')}`)
})

test('2 players: forfeiting asks first, then ends the game on both screens', { skip, timeout: 60_000 }, async () => {
  const a = await openPage(await browser.newContext())
  const b = await openPage(await browser.newContext())
  const code = await createRoom(a, 'Ana', 2)
  await joinRoom(b, code, 'Bruno')
  await ready(a)
  await ready(b)
  await a.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })

  // The closing dialog stays in the DOM for its exit animation, so the score bar button is addressed through the score bar
  const scorebar = a.locator('header[aria-label="Placar"]')

  // Backing out of the question changes nothing
  await scorebar.getByRole('button', { name: 'Desistir' }).click()
  await a.getByRole('heading', { name: 'Desistir do jogo?' }).waitFor()
  await a.locator('dialog[open]').getByRole('button', { name: 'Continuar jogando' }).click()
  await a.getByRole('heading', { name: 'Desistir do jogo?' }).waitFor({ state: 'detached', timeout: 5_000 })

  // Ana is on team A, so team B wins
  await scorebar.getByRole('button', { name: 'Desistir' }).click()
  await a.locator('dialog[open]').getByRole('button', { name: 'Desistir', exact: true }).click()
  for (const page of [a, b]) {
    await page.getByRole('heading', { name: 'Equipe B venceu o jogo!' }).waitFor({ timeout: 10_000 })
    await page.getByText('Ana desistiu: a Equipe A perdeu o jogo.').waitFor()
  }

  assert.deepEqual(a.problems, [], `page A: ${a.problems.join(' | ')}`)
  assert.deepEqual(b.problems, [], `page B: ${b.problems.join(' | ')}`)
})

test('2 players: the player left behind votes to end the game when the other one drops', { skip, timeout: 60_000 }, async () => {
  const a = await openPage(await browser.newContext())
  const contextB = await browser.newContext()
  const b = await openPage(contextB)
  const code = await createRoom(a, 'Ana', 2)
  await joinRoom(b, code, 'Bruno')
  await ready(a)
  await ready(b)
  await a.locator('.hand-area .card').first().waitFor({ timeout: 10_000 })

  await contextB.close() // Bruno drops
  await a.getByText('Bruno está desconectado.').waitFor({ timeout: 10_000 })
  await a.getByRole('button', { name: 'Propor encerrar' }).click()

  // Ana is the only seat left connected, so her vote is unanimous
  await a.getByText('Jogo encerrado por votação: Bruno estava desconectado.').waitFor({ timeout: 10_000 })
  await a.getByText('Aguardando jogadores').waitFor()
  assert.deepEqual(a.problems, [], `page A: ${a.problems.join(' | ')}`)
})
