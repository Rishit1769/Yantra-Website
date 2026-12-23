import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const destination = process.argv[2]
if (!destination) throw new Error('Pass an output directory.')
await mkdir(destination, { recursive: true })
const browser = await chromium.launch({ args: process.env.YANTRA_GPU === 'metal' ? ['--use-angle=metal'] : [] })
const profiles = []
try {
  for (const [device, width, height] of [['desktop', 1280, 800], ['mobile', 390, 844]]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: device === 'mobile',
      ...(process.env.YANTRA_RECORD === '1' && device === 'desktop'
        ? { recordVideo: { dir: destination, size: { width, height } } } : {}),
    })
    for (const scene of ['liquid', 'particles', 'engine']) {
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()) })
      await page.goto(`${process.env.YANTRA_TEST_URL ?? 'http://127.0.0.1:3181'}/scene-preview?scene=${scene}`)
      const surface = page.locator('[data-webgl="ready"]')
      await surface.waitFor()
      await page.waitForFunction(() => document.querySelector('[data-profile]'))
      await surface.screenshot({ path: join(destination, `${scene}-${device}.png`) })
      profiles.push(await surface.evaluate((element, info) => {
        const canvas = element.querySelector('canvas')
        const gl = canvas.getContext('webgl2')
        const debug = gl.getExtension('WEBGL_debug_renderer_info')
        return {
          ...info, ...JSON.parse(element.dataset.profile),
          renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
          dpr: +(canvas.width / canvas.clientWidth).toFixed(2),
        }
      }, { scene, device, errors }))
      if (device === 'desktop') {
        await page.mouse.move(950, 390, { steps: 12 })
        await page.evaluate(() => scrollTo(0, 240))
        await page.waitForFunction(() => Math.abs(scrollY - 240) < 2)
        await page.waitForTimeout(730)
        await surface.screenshot({ path: join(destination, `${scene}-scroll.png`) })
        if (scene === 'engine') {
          await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
          await page.waitForTimeout(830)
          await surface.screenshot({ path: join(destination, 'engine-reassembled.png') })
        }
      }
      const video = page.video()
      await page.close()
      if (video) {
        await video.saveAs(join(destination, `${scene}-motion.webm`))
        await video.delete()
      }
    }
    await context.close()
  }
} finally {
  await browser.close()
}
await writeFile(join(destination, 'performance.json'), JSON.stringify(profiles, null, 2) + '\n')
