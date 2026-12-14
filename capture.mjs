// Regenerate the offline poster frames from the live scene after a model change.
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('assets/frames', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1536, height: 1000 } })
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, options) {
      if (name === 'webgl2') options = { ...options, preserveDrawingBuffer: true }
      return orig.call(this, name, options)
    }
  })
  await page.goto(new URL('./index.html', import.meta.url).href)
  await page.addStyleTag({ content: '#world{width:960px;height:700px;inset:0}' })
  async function frame(name) {
    const data = await page.evaluate(async () => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const canvas = document.querySelector('canvas')
      if (!canvas.getContext('webgl2')) throw Error('Rendering requires WebGL2')
      const poster = document.createElement('canvas')
      poster.width = canvas.width
      poster.height = canvas.height
      const ctx = poster.getContext('2d')
      ctx.fillStyle = '#101b2a'
      ctx.fillRect(0, 0, poster.width, poster.height)
      ctx.drawImage(canvas, 0, 0)
      return poster.toDataURL('image/webp', 0.91).split(',')[1]
    })
    writeFileSync('assets/frames/' + name + '.webp', Buffer.from(data, 'base64'))
  }
  await frame('0')
  await page.addStyleTag({ content: '#world{width:798px;height:660px}' })
  for (let i = 1; i <= 6; i++) {
    await page.locator('.chapter').nth(i).click()
    await frame(i)
    if ([1, 3, 5, 6].includes(i)) {
      await page.locator('#try').click()
      await frame(i + 'b')
    }
  }
} finally {
  await browser.close()
}
