import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const directory = process.argv[2]
if (!directory) throw new Error('Pass an output directory for screenshots and profiling data.')
const baseURL = process.env.YANTRA_TEST_URL ?? 'http://127.0.0.1:3181'
await mkdir(directory, { recursive: true })

const browser = await chromium.launch({ args: process.env.YANTRA_GPU === 'metal' ? ['--use-angle=metal'] : [] })
const cases = [
  ['wide', { width: 1680, height: 1050 }, false],
  ['desktop', { width: 1440, height: 900 }, false],
  ['tablet', { width: 820, height: 1180 }, true],
  ['mobile', { width: 390, height: 844 }, true],
]
const results = []
try {
  for (const [name, viewport, touch] of cases) {
    const context = await browser.newContext({
      baseURL, viewport, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1,
    })
    const page = await context.newPage()
    // The captures and timings are of the homepage, not its first-visit opening.
    await page.addInitScript(() => sessionStorage.setItem('yantra-opening', 'seen'))
    await page.addInitScript(() => {
      const observations = { fcp: 0, lcp: 0, longTasks: 0, longestTask: 0 }
      window.observations = observations
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) observations.fcp = entry.startTime
      }).observe({ type: 'paint', buffered: true })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) observations.lcp = entry.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          observations.longTasks++
          observations.longestTask = Math.max(observations.longestTask, entry.duration)
        }
      }).observe({ type: 'longtask', buffered: true })
    })
    await page.goto('/')
    const hero = page.locator('.scene-liquid[data-webgl="ready"]')
    await hero.waitFor({ timeout: 20000 })
    await page.evaluate(() => document.fonts.ready)
    const profile = await page.evaluate(async () => {
      const frames = []
      await new Promise((resolve) => {
        const start = performance.now()
        let previous = 0
        function next(now) {
          if (previous) frames.push(now - previous)
          previous = now
          if (now - start < 3000) requestAnimationFrame(next)
          else resolve()
        }
        requestAnimationFrame(next)
      })
      const sorted = [...frames].sort((a, b) => a - b)
      const total = frames.reduce((sum, frame) => sum + frame, 0)
      const canvas = document.querySelector('.scene-liquid canvas')
      const gl = canvas.getContext('webgl2')
      const adapter = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        ...window.observations,
        fps: +(1000 * frames.length / total).toFixed(1),
        p95FrameMs: +sorted[Math.floor(sorted.length * .95)].toFixed(1),
        renderDpr: +(canvas.width / canvas.clientWidth).toFixed(2),
        gpu: adapter ? gl.getParameter(adapter.UNMASKED_RENDERER_WEBGL) : 'Unavailable',
        scriptBytes: performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      }
    })
    await page.screenshot({ path: join(directory, `hero-${name}.png`) })
    // Full-page captures already run in the visual route tests. Capture only
    // the current viewport here to keep the hardware framebuffer small.
    results.push({ name, viewport, touch, browser: browser.version(), ...profile })
    if (name === 'desktop' || name === 'mobile') {
      for (const section of ['introduction', 'models', 'integrations', 'inference', 'developer-experience', 'control', 'distribution']) {
        await page.locator(`#${section}`).screenshot({ path: join(directory, `${section}-${name}.png`) })
      }
      await page.getByRole('button', { name: 'Ollama' }).click()
      await page.locator('.gateway').screenshot({ path: join(directory, `gateway-${name}.png`) })
      const stage = page.locator('.engine-stage')
      await stage.scrollIntoViewIfNeeded()
      await stage.locator('[data-webgl="ready"]').waitFor()
      for (const [label, progress] of [['assembled', .02], ['separated', .55], ['reassembled', .99]]) {
        await seekAssembly(page, progress)
        await page.waitForTimeout(1800)
        await stage.screenshot({ path: join(directory, `runtime-${label}-${name}.png`) })
      }
      const runtimeProfile = await stage.locator('.scene-engine').getAttribute('data-profile')
      results.at(-1).runtime = runtimeProfile && JSON.parse(runtimeProfile)
      await page.locator('.execution').screenshot({ path: join(directory, `execution-${name}.png`) })
    }
    await context.close()
  }

  if (process.env.YANTRA_RECORD === '1') {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: 1280, height: 800 },
      recordVideo: { dir: directory, size: { width: 1280, height: 800 } },
    })
    const hero = await context.newPage()
    await hero.goto('/')
    await hero.locator('.scene-liquid[data-webgl="ready"]').waitFor()
    // Capture the entire motion cycle without moving the pointer.
    await hero.waitForTimeout(36500)
    await saveVideo(hero, 'hero-motion.webm')

    const runtime = await context.newPage()
    await runtime.goto('/#architecture')
    await runtime.locator('.engine-stage').scrollIntoViewIfNeeded()
    await runtime.locator('.scene-engine[data-webgl="ready"]').waitFor()
    await runtime.evaluate(async () => {
      const track = document.querySelector('.engine-track')
      const stage = track.querySelector('.engine-stage')
      const top = track.getBoundingClientRect().top + scrollY
      const distance = track.offsetHeight - stage.offsetHeight
      const duration = 16000
      await new Promise(resolve => {
        const start = performance.now()
        function advance(now) {
          const progress = Math.min(1, (now - start) / duration)
          scrollTo(0, top + distance * progress)
          if (progress < 1) requestAnimationFrame(advance)
          else resolve()
        }
        requestAnimationFrame(advance)
      })
    })
    await runtime.waitForTimeout(2000)
    await saveVideo(runtime, 'runtime-motion.webm')
    await context.close()
  }
} finally {
  await browser.close()
}
await writeFile(join(directory, 'performance.json'), JSON.stringify(results, null, 2) + '\n')

async function seekAssembly(page, progress) {
  await page.locator('.engine-track').evaluate((track, fraction) => {
    const top = track.getBoundingClientRect().top + scrollY
    const distance = track.offsetHeight - track.querySelector('.engine-stage').offsetHeight
    scrollTo(0, top + distance * fraction)
  }, progress)
}

async function saveVideo(page, filename) {
  const video = page.video()
  await page.close()
  await video.saveAs(join(directory, filename))
  await video.delete()
}
