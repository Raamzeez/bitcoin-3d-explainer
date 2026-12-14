import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { compute, apply } from './src/game/labs.js'
import { pages } from './src/game/course.js'
import { adventure, items, props } from './src/game/island.js'
import { regions, nearest, spawn, step, distance, groundAt, surface } from './src/game/physics.js'
const game = adventure()
assert.equal(game.live(items[12][0]), false)
const tick = (p, x = 0, z = 0, opts = {}) => {
  const spring = game.springs.find((o) => distance(o, p) < 1.72 && p.y < surface(o.x, o.z) + 17)
  step(p, { x, z, ...opts }, 1 / 120, false, [], spring)
}
const p = spawn()
p.buffer = 0.15
for (let i = 0; i < 225; i++) tick(p, 0, 0, { hold: true })
assert(p.hover && p.fuel < 0.7)
assert(Math.abs(p.y - regions[0].y - 4.2) < 0.1)
for (let i = 0; i < 240; i++) tick(p)
assert(p.on && p.fuel === 1)
tick(p, 1, 0, { dash: true })
assert(p.dash > 0 && p.vx > 30)
assert(groundAt(0, -16, true) > groundAt(0, -16, false) + 2)
for (const o of props) assert.equal(nearest(o).i, o.zone)
const race = spawn(11)
assert.equal(game.touch(items[11][0], 0), 'pickup')
assert(game.advance(10))
assert.equal(game.zones[11].collected.size, 0)
function contact(p, i, time) {
  for (const o of items[i]) {
    if (Math.hypot(o.x - p.x, o.z - p.z, o.y - p.y - 1) < o.radius) game.touch(o, time, false)
  }
}
for (let i = 0; i < 9 * 120 && !game.zones[11].done; i++) {
  const next = items[11][game.zones[11].collected.size],
    d = distance(race, next)
  tick(race, (next.x - race.x) / d, (next.z - race.z) / d)
  contact(race, 11, 10 + i / 120)
}
assert(race.skim && game.zones[11].done)
const up = spawn(7)
for (let i = 0; i < 360; i++) {
  tick(up, 0, -1)
  contact(up, 7, i / 120)
}
assert(game.zones[7].done)
assert(up.rail)
tick(up, 0, -1, { dash: true })
assert(!up.rail && up.dash > 0)
for (const jet of game.springs) {
  const flyer = Object.assign(spawn(), { x: jet.x, z: jet.z, y: surface(jet.x, jet.z) })
  let riding = false
  for (let i = 0; i < 960; i++) {
    tick(flyer)
    if (flyer.rail) riding = true
    if (riding && !flyer.rail) break
  }
  assert(riding && distance(flyer, jet.path(1)) < 0.1)
}
const hit = (i, j = 0, dash = false) => game.touch(items[i][j], 20, dash)
assert.equal(hit(0), 'win')
for (let i = 0; i < 3; i++) assert.equal(hit(1), 'win')
assert(game.zones[1].flip)
assert.equal(hit(2, 1), undefined)
hit(2)
assert.equal(hit(2, 2), 'fail')
hit(2, 1)
hit(3, 0)
assert.equal(hit(3, 3), undefined)
hit(3, 1)
hit(3, 3)
assert(!game.zones[3].collected.has(items[3][2]))
hit(4)
hit(4, 2)
assert.equal(hit(4, 1), undefined)
assert.equal(hit(5), 'spin')
for (let i = 0; i < 3; i++) hit(5, i, true)
assert.equal(hit(6), 'fail')
assert(!game.live(items[12][0]))
hit(6, 1)
assert(game.live(items[12][0]))
for (const i of [8, 9, 10, 12, 13]) items[i].forEach((o, j) => hit(i, j))
assert(game.zones.every((a) => a.done))
const restored = adventure(
  regions.map((r) => r.i),
  2,
)
assert.equal(restored.zones[4].choice, 2)
restored.reset(4)
assert.equal(restored.zones[4].done, false)
assert.equal(pages.flatMap((p) => p.examples).length, 86)
for (const page of pages)
  for (const row of page.examples)
    for (const x of row.split('|')) if (x.startsWith('@')) assert(compute(x.slice(1)))
assert.equal(pages.length, 29)
assert.equal(compute('hello'), '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
assert.notEqual(compute('hello'), compute('Hello'))
assert.equal(compute('tamper'), 'Invalid ✕')
assert.equal(compute('verify'), 'Valid ✓')
assert.equal(compute('proof'), 'One hash ✓')
assert.equal(compute('partialLab'), 'Invalid ✕')
assert.equal(compute('fixedLab'), 'Valid ✓')
assert.equal(compute('repeatLab'), 'Missing or spent')
const before = new Map([['a', 10]])
assert.throws(() => apply(before, ['a', 'a'], [20], 'b'))
assert.throws(() => apply(before, ['a'], [11], 'b'))
assert.equal(apply(before, ['a'], [9], 'b').fee, 1)
assert.equal(before.get('a'), 10)
const url = new URL('game.html', import.meta.url).href
async function browserRun(webgl) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'],
  })
  try {
    const p = await browser.newPage({
      viewport: webgl ? { width: 1160, height: 780 } : { width: 390, height: 844 },
      offline: true,
    })
    const errors = []
    p.setDefaultTimeout(16000)
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push(r.url())
    })
    if (webgl)
      await p.addInitScript(() => {
        const connect = AudioNode.prototype.connect
        AudioNode.prototype.connect = function (dest, ...args) {
          if (dest instanceof AudioDestinationNode) {
            const meter = this.context.createAnalyser()
            connect.call(this, meter)
            const samples = new Float32Array(meter.fftSize)
            window.level = () => {
              meter.getFloatTimeDomainData(samples)
              return Math.max(...samples.map(Math.abs))
            }
          }
          return connect.call(this, dest, ...args)
        }
      })
    await p.goto(url)
    const byId = (id) => p.locator('#' + id)
    if (webgl) {
      assert(await byId('fallback').isHidden())
      await p.keyboard.down('w')
      await p.locator('#steps .past').first().waitFor({ state: 'attached' })
      await p.keyboard.up('w')
      assert(await byId('sheet').isHidden())
      assert.equal(await byId('speech').count(), 0)
      await p.waitForFunction(() => window.level?.() > 0.001)
      await byId('sound').click()
      await p.waitForFunction(() => window.level() < 0.0001)
      await byId('sound').click()
      await p.waitForFunction(() => window.level() > 0.001)
      await p.reload()
      assert.equal(await p.locator('#steps .past').count(), 1)
      await p.keyboard.down('Space')
      await byId('fuel').waitFor({ state: 'visible' })
      await p.keyboard.up('Space')
      await p.keyboard.press('Shift')
      for (const r of regions.slice(1)) {
        await p.keyboard.press('m')
        await p.locator('[data-to="' + r.i + '"]').click()
        assert.equal(await byId('title').innerText(), r.name)
        if (r.i === 1) {
          await p.keyboard.down('w')
          await p.locator('#steps .past').nth(1).waitFor({ state: 'attached' })
          await p.keyboard.up('w')
          assert(await byId('sheet').isHidden())
        }
      }
      await p.keyboard.press('Escape')
      await byId('resume').click()
      await p.keyboard.press('f')
      await byId('inside').locator('summary').first().click()
      assert.match(await byId('inside').innerText(), /Invalid/)
      const phone = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        offline: true,
      })
      phone.on('pageerror', (e) => errors.push(String(e)))
      await phone.goto(url)
      const cdp = await phone.context().newCDPSession(phone)
      const { x, y, width, height } = await phone.locator('#jump').boundingBox()
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
      })
      await phone.locator('#fuel').waitFor({ state: 'visible' })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await phone.locator('#compass').tap()
      await phone.locator('[data-to="11"]').tap()
      assert.equal(await phone.locator('#title').innerText(), regions[11].name)
    } else {
      await byId('guideLink').click()
      for (let i = 0; i < 14; i++) {
        assert.match(await byId('inside').innerText(), new RegExp(regions[i].name))
        await byId('next').click()
      }
      assert(await byId('visit').isHidden())
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
console.log('Flight, water race, updraft, 14 landmarks and textbook examples passed')
await browserRun(true)
await browserRun(false)
console.log('Desktop and touch controls, sound, map, save and optional guide passed')
