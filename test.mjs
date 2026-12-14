import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const url = new URL('index.html', import.meta.url).href

async function check(staticOnly, width, height) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [staticOnly ? '--disable-webgl' : '--enable-unsafe-swiftshader'],
  })
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      offline: true,
    })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (request) => {
      if (/^https?:/.test(request.url())) errors.push(request.url())
    })
    await page.goto(url)
    const wait = () =>
      page.evaluate(async () => {
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
      })
    await wait()
    const click = (selector) => page.locator(selector).click()
    const text = (selector) => page.locator(selector).innerText()
    assert.equal(await page.locator('#atlas.still').count(), Number(staticOnly))
    assert.equal(await page.locator('.label:visible').count(), 6)
    await click('#glossary')
    await page.fill('#search', 'nonce')
    assert.equal(await text('dt'), 'Nonce')
    await page.keyboard.press('Escape')
    await click('#sources')
    assert.equal(await page.locator('#content .ref').count(), 7)
    await click('#close')
    const wallet = page.locator('.label').first()
    const start = await wallet.boundingBox()
    await click('#plus')
    await wait()
    const magnified = await wallet.boundingBox()
    assert.ok(!magnified || Math.abs(start.x - magnified.x) > 10)
    await click('#reset')
    await wait()
    if (!staticOnly) {
      const box = await page.locator('canvas').boundingBox()
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + 100, y + 40, { steps: 5 })
      await page.mouse.up()
      await wait()
      assert.notEqual((await wallet.boundingBox())?.x, start.x)
      await click('#reset')
      await wait()
      await click('#motion')
      assert.equal(await page.locator('#motion').getAttribute('title'), 'Pause animation')
      await click('#motion')
    }
    await click('#expand')
    await wait()
    assert.equal(await page.locator('.big').count(), 1)
    await page.keyboard.press('Escape')
    await wait()
    await wallet.click()
    await wait()
    const tags = [0, 2, 4, 3, 1, 3, 3]
    const results = ['', 'Invalid signature', '2,000 sats', 'Node 3', '00', 'Link broken', 'A wins']
    for (let i = 1; i <= 6; i++) {
      assert.equal(
        await page.locator('.chapter[aria-current]').innerText(),
        ['', 'Wallets', 'Transactions', 'Nodes', 'Mining', 'Blockchain', 'Consensus'][i],
      )
      assert.equal(await page.locator('.tag:visible').count(), tags[i], 'Missing initial label in step ' + i)
      await click('#try')
      await wait()
      await page.waitForSelector('#try:enabled')
      const allTags = (await page.locator('.tag:visible').allTextContents()).join(' ')
      assert.ok(allTags.includes(results[i]), 'Missing result in step ' + i + ' ' + allTags)
      if (i === 4) assert.match(await text('#example'), /Hash 00[0-9a-f]{14}/)
      if (i === 6) assert.equal(await page.locator('.tag:visible').count(), 4)
      await click('#try')
      await wait()
      await click('#more')
      assert.equal(await page.locator('#modal .ref b').count(), 2)
      await click('#close')
      await click('#next')
      await wait()
    }
    assert.equal(await text('[aria-current]'), 'Overview')
    await page.keyboard.press('ArrowRight')
    await click('#back')
    await wait()
    assert.equal(await text('[aria-current]'), 'Overview')
    assert.deepEqual(errors, [])
    console.log(
      'Passed offline tour and controls at ' +
        width +
        ' × ' +
        height +
        (staticOnly ? ' with WebGL disabled' : ' with WebGL'),
    )
  } finally {
    await browser.close()
  }
}
await check(false, 1366, 768)
await check(false, 390, 844)
await check(true, 1024, 768)
