import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { course, player, step, distance } from './src/game/physics.js'
import { levels, missions } from './src/game/course.js'

// Cross both answer routes using only directional input and the two jumps.
for (let zone = 0; zone < levels.length; zone++) {
  for (const fork of [0, 1]) {
    const world = course(zone)
    const pads = world.pads.filter((a) => a !== world.forks[1 - fork])
    let time = 0
    const dt = 1 / 120
    for (let n = 0; n < pads.length - 1; n++) {
      const here = pads[n],
        there = pads[n + 1]
      const p = player(here)
      p.on = here
      if (here.kind === 'start') p.z = -15
      if (here.kind === 'stop') p.z = here.z - 5.6
      let didJump = false,
        landed = false
      for (let tick = 0; tick < 250; tick++) {
        if (tick === 0 || tick === 68) p.buffer = 0.11
        const d = Math.max(1, distance(p, there))
        step(
          p,
          world,
          { x: (there.x - p.x) / d, z: (there.z - p.z) / d, jump: () => (didJump = true) },
          dt,
          (time += dt),
        )
        if (p.on === there) {
          landed = true
          break
        }
      }
      assert(didJump && landed, 'Unreachable ' + zone + ' ' + here.kind + ' to ' + there.kind + ' ' + fork)
    }
  }
}
console.log('All 13 islands and both routes crossed in 3D')
const url = new URL('game.html', import.meta.url).href
const actions = {
  bank: [0],
  copies: [0],
  hash: [0, 0],
  sign: [0],
  edit: [0, 0],
  split: [0, 1],
  mine: [1],
  fork: [1],
  chain: [0, 0],
  reward: [0, 0, 0, 0, 1],
  tree: [0, 1],
  relay: [0, 1, 2],
  depth: [0, 0],
  channel: [0],
  audit: [2, 1, 3, 0],
}
async function play(webgl) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  try {
    const page = await browser.newPage({
      viewport: webgl ? { width: 1080, height: 720 } : { width: 390, height: 844 },
      offline: true,
    })
    const errors = []
    page.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    page.setDefaultTimeout(14000)
    await page.goto(url)
    const click = (selector) => page.locator(selector).click()
    const option = (i) => click('.options button:nth-child(' + (i + 1) + ')')
    assert.equal(await page.isHidden('#fallback'), webgl)
    if (webgl) {
      await page.keyboard.down('w')
      await page.waitForSelector('#sheet[open]')
      await page.keyboard.up('w')
      assert.match(await page.innerText('#score'), /^3 /)
      assert.equal(await page.locator('.options button').count(), 1)
      assert.equal(await page.innerText('.options button'), 'Send $30 to Bob')
      await option(0)
      assert.deepEqual(await page.locator('.account strong').allTextContents(), ['$70', '$50'])
      await click('#resume')
      await page.reload()
      await page.waitForSelector('#goal:text("Walk to the two computers")')
      await page.keyboard.press('m')
      await click('[data-zone="0"]')
    }
    for (const [zone, l] of levels.entries()) {
      assert.equal(await page.innerText('#title'), l.name)
      for (const id of l.ids) {
        await click('#assist')
        assert.equal(await page.innerText('#inside h2'), missions[id][0])
        const [, , type, correct] = missions[id]
        if (Array.isArray(type)) {
          await option((correct + 1) % type.length)
          assert(await page.isVisible('.answer.bad'))
        }
        for (const i of Array.isArray(type) ? [correct] : actions[type]) await option(i)
        await click('#resume')
      }
      if (webgl) await click('#assist')
      await click('#lane' + (1 - l.bridge[3]))
      assert(await page.isVisible('#fork'))
      await click('#lane' + l.bridge[3])
      await click('#assist')
      await click('#next')
    }
    for (const i of [1, 2, 0, 0, 1, 1]) {
      if (await page.isVisible('#share')) await page.locator('#share').fill('30')
      await option(i)
      await click('#advance')
    }
    assert.equal(await page.innerText('h2'), 'Payment verified')
    await click('#overview')
    assert.equal(await page.locator('.map button b:text("✓")').count(), 13)
    assert.deepEqual(errors, [])
    console.log(webgl ? '3D' : 'No WebGL', '26 lessons, 13 junctions, 6 advanced checks passed')
  } finally {
    await browser.close()
  }
}
await play(false)
await play(true)
