import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { course, createPlayer, respawn, step } from './src/game/physics.js'
import { bridges, levels } from './src/game/course.js'
import { mkdirSync } from 'node:fs'
mkdirSync('tmp', { recursive: true })
// Find an actual jump from each platform to its successor across the whole course.
for (let zone = 0; zone < 10; zone++) {
  const pads = course(zone)
  const lane = bridges[zone][3] ? 3 : 8
  const route = [0, 1, 2, lane, 4, 5, 6, 7]
  for (let n = 0; n < route.length - 1; n++) {
    let reached = false
    for (let lead = -40; lead <= 40 && !reached; lead += 4) {
      const p = createPlayer()
      respawn(p, pads, route[n])
      p.x += lead * 0.04
      for (let tick = 0; tick < 180; tick++) {
        if (tick === 0) p.buffer = 0.1
        step(p, pads, 1, 1 / 120, tick / 120, pads[route[n + 1]].x + 0.3, () => {})
        if (p.on === route[n + 1]) {
          reached = true
          break
        }
      }
    }
    assert.ok(reached, 'Unreachable ' + zone + ' / ' + route[n + 1])
  }
}
console.log('All 70 required platform crossings reachable')
const steps = [
  [1],
  [2],
  [1, 2, 4],
  [0],
  [0],
  [0, 0],
  [0, 1, 2],
  [1],
  [0, 0],
  [2],
  [0, 1],
  [0],
  [1],
  [1],
  [0, 0, 0, 0, 1],
  [2],
  [1],
  [0, 0],
  [0, 0],
  [2, 1, 3, 0],
]
async function tour(width, height, webgl) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  try {
    const page = await browser.newPage({ viewport: { width, height }, offline: true, hasTouch: width < 500 })
    const errors = []
    page.on('pageerror', (e) => {
      console.error(e)
      errors.push(e.message)
    })
    page.setDefaultTimeout(12000)
    await page.goto(new URL('game.html', import.meta.url).href)
    const click = (s) => page.locator(s).click()
    const snap = (name) => page.screenshot({ path: 'tmp/' + name + width + '.png' })
    await click('#how')
    await click('#understood')
    await click('#play')
    await click('#pause')
    await click('#return')
    await click('#route')
    await click('[data-z="0"]')
    await click('#warp')
    if (width > 600) {
      await page.keyboard.down('ArrowRight')
      await page.keyboard.press('Space')
      await page.waitForFunction(() => parseInt(document.querySelector('#score').innerText) > 0)
      await page.keyboard.up('ArrowRight')
    }
    for (let id = 0; id < 20; id++) {
      const i = Math.floor(id / 2)
      await click('#assist')
      if (id === 0 || id === 12 || id === 10 || id === 2) await snap('lab' + id + '-')
      if (id === 0) {
        await click('.options button:first-child')
        assert.ok(await page.locator('.bad').count())
      }
      for (const j of steps[id]) await page.locator('.options button').nth(j).click()
      await page.waitForSelector('#resume')
      if (id === 12) assert.match(await page.locator('code').innerText(), /^00[\da-f]{62}$/)
      await click('#resume')
      if (id % 2 === 0) {
        if (id === 0) {
          await page.waitForTimeout(550)
          await snap('bridge')
          await click('#lane' + (1 - bridges[i][3]))
          assert.match(await page.locator('#question').innerText(), /Try again/)
        }
        await click('#lane' + bridges[i][3])
        if (id === 4) {
          await page.reload()
          await click('#play')
          assert.equal(await page.locator('#goal').innerText(), levels[i].goals[1])
        }
      } else {
        await click('#assist')
        if (i < 9) await click('#forward')
        console.log('Passed', width, levels[i].name)
      }
    }
    assert.match(await page.locator('#sheetTitle').innerText(), /Delivery complete/i)
    await snap('end')
    await click('#forward')
    await click('#play')
    assert.equal(await page.locator('#goal').innerText(), levels[0].goals[0])
    await click('#route')
    await click('#trial')
    for (const [n, choice] of [1, 2, 0, 0, 1, 1].entries()) {
      if (n === 4) {
        await page.locator('#share').focus()
        await page.keyboard.press('Home')
        for (let j = 1; j < 30; j++) await page.keyboard.press('ArrowRight')
      }
      if (n === 1 || n === 4) await snap('trial' + n + '-')
      await page.locator('.options button').nth(choice).click()
      await click('#advance')
    }
    assert.equal(await page.locator('#inside h2').innerText(), 'Node operator')
    await click('#returnMap')
    assert.match(await page.locator('#trial').innerText(), /Replay/)
    console.log('Passed operator trial at', width)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
await tour(1280, 760, true)
await tour(390, 844, false)
