import { beats } from './src/game/course.js'
import { player, course, step, motion, distance } from './src/game/physics.js'
const world = course()
let failures = [],
  jumps = 0
function test(a, b, t) {
  for (const launch of [0, 1.35, 2.6, 3.8]) {
    for (const delay of [999, 42, 65, 85]) {
      motion(a, t)
      motion(b, t)
      const p = player(a),
        pads = [a, b]
      delete a.hit
      delete a.gone
      delete b.hit
      delete b.gone
      p.z -= Math.min(a.d / 2 - 0.32, launch)
      p.x += Math.sign(b.x - a.x) * Math.min(Math.abs(b.x - a.x), a.w / 2 - 0.4, launch * 0.7)
      if (a.kind === 'fast') p.boost = 1.4
      if (a.kind === 'spring') {
        p.on = null
        p.vy = 18.85
        p.grace = 0
      }
      for (let j = 0; j < 270; j++) {
        const d = Math.max(1, distance(p, b)),
          input = { x: (b.x - p.x) / d, z: (b.z - p.z) / d }
        if ((j === 0 && a.kind !== 'spring') || j === delay) p.buffer = 0.115
        if (step(p, pads, input, 1 / 120, t + j / 120)) break
        if (p.on === b || (b.kind === 'spring' && p.vy > 18)) return true
        if (p.y < a.y - 3) break
      }
    }
  }
}
let prev = world.pads[0]
for (const beat of beats.slice(1)) {
  const { path, targets } = world.runs[beat.id]
  const line = [prev, ...path.filter((x) => x.kind !== 'bonus'), targets[beat.correct]]
  if (line.at(-1).exit) line.push(line.at(-1).exit)
  for (let n = 0; n < line.length - 1; n++) {
    const a = line[n],
      b = line[n + 1]
    jumps++
    const times = [0, 1, 2, 3, 4].filter((t) => !test(a, b, t))
    if (times.length > 0)
      failures.push([
        beat.id,
        a.n,
        b.n,
        a.kind,
        b.kind,
        +(a.origin - b.origin).toFixed(2),
        +(b.home - a.home).toFixed(2),
        times.length,
      ])
  }
  prev = line.at(-1)
}
console.log(jumps, 'crossings tested at five movement phases')
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { compute, apply } from './src/game/labs.js'
import { pages } from './src/game/course.js'
assert.deepEqual(failures, [])
for (const run of world.runs) {
  const main = run.path.find((a) => a.kind === 'hub')
  for (const pad of run.stations || []) {
    const launch = { ...main, z: pad.z, d: 3 }
    assert(test(launch, pad, 0))
    assert(test(pad, launch, 0))
  }
}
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
console.log('Side islands, hash, signature, mining and accounting checks passed')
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
      await p.waitForFunction((cue) => document.querySelector('#speech').textContent === cue, beats[1].cue)
      await p.keyboard.up('w')
      await byId('readout').waitFor({ state: 'visible' })
      const board = await byId('readout').innerText()
      for (const value of ['$70', '$50', '$120']) assert(board.includes(value))
      assert(!(await byId('sheet').isVisible()))
      await p.waitForFunction(() => window.level?.() > 0.001)
      await byId('sound').click()
      await p.waitForFunction(() => window.level() < 0.0001)
      await byId('sound').click()
      await p.waitForFunction(() => window.level() > 0.001)
      await p.reload()
      assert.match(await byId('speech').innerText(), /ledger/)
      await p.keyboard.press('f')
      assert.match(await byId('speech').innerText(), /atomic update/)
      await p.keyboard.press('f')
      await p.keyboard.press('h')
      await p.keyboard.press('h')
      await byId('right').waitFor({ state: 'visible' })
      assert.equal(await byId('left').innerText(), '$120')
      await p.keyboard.press('m')
      await p.locator('[data-page="5"]').click()
      await p.keyboard.press('h')
      await p.waitForFunction(
        (hash) => document.querySelector('#readout code')?.textContent === hash,
        compute('hello'),
      )
      await p.keyboard.press('h')
      await p.waitForFunction(
        (hash) => document.querySelector('#readout code')?.textContent === hash,
        compute('Hello'),
      )
      for (const pg of pages) {
        await p.keyboard.press('m')
        await p.locator('[data-page="' + pg.number + '"]').click()
        assert.equal(await byId('speech').innerText(), beats[pg.start].cue)
        await p.evaluate(() => new Promise(requestAnimationFrame))
      }
      console.log('3D opening, live audio, mute, save, hashes and 29 destinations passed')
    } else {
      assert(await byId('fallback').isVisible())
      for (const b of beats) {
        assert.equal(await byId('speech').innerText(), b.cue)
        const options = p.locator('#assistChoices button')
        if (b.labels.length > 1) {
          await options.nth(1 - b.correct).click()
          assert.equal(await byId('speech').innerText(), b.why)
        }
        await options.nth(b.correct).click()
        assert(!(await byId('sheet').isVisible()))
      }
      assert.match(await byId('speech').innerText(), /Thanks, Pip/)
      console.log('All 86 story actions and wrong turns passed in lesson-only mode')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
await browserRun(false)
await browserRun(true)
