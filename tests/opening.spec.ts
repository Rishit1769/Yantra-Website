import { expect, test, type Page } from '@playwright/test'

const withoutWebGL = (page: Page) => page.addInitScript(() => {
  const getContext = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
    return type.startsWith('webgl') ? null : Reflect.apply(getContext, this, [type, ...args])
  } as typeof getContext
})
const overlay = (page: Page) => page.locator('.opening')
const done = async (page: Page) => {
  await expect(overlay(page)).toHaveCount(0, { timeout: 15_000 })
  await expect(page.locator('html')).not.toHaveAttribute('data-opening', '')
  await expect(page.locator('[inert]')).toHaveCount(0)
}

test('the opening plays once per session and leaves nothing behind', async ({ page }) => {
  await page.goto('/')
  await expect(overlay(page)).toBeVisible()
  await expect(page.locator('main')).toHaveAttribute('inert', '')
  await done(page)
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)

  await page.getByRole('link', { name: 'Documentation' }).first().click()
  await expect(overlay(page)).toHaveCount(0)
  await page.goBack()
  await expect(overlay(page)).toBeHidden()
  await page.goForward()
  await page.getByRole('link', { name: 'YANTRA home' }).first().click()
  await expect(page).toHaveURL(/\/$/)
  await expect(overlay(page)).toBeHidden()
  await page.reload()
  await expect(overlay(page)).toBeHidden()
})

test('internal routes and deep links open directly', async ({ page }) => {
  await page.goto('/documentation')
  await expect(overlay(page)).toHaveCount(0)
  await page.goto('/#architecture')
  await expect(overlay(page)).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Follow an agent run.' })).toBeInViewport()
})

test('reduced motion fades without expanding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => new MutationObserver(() => {
    if (document.querySelector('.opening[data-phase="reveal"]')) sessionStorage.setItem('expanded', 'yes')
  }).observe(document, { subtree: true, attributes: true }))
  await page.goto('/')
  await done(page)
  expect(await page.evaluate(() => sessionStorage.getItem('expanded'))).toBeNull()
})

test('a browser without WebGL is revealed onto the poster', async ({ page }) => {
  await withoutWebGL(page)
  await page.goto('/')
  await done(page)
  expect(await page.evaluate(() => performance.now())).toBeLessThan(5000)
  await expect(page.locator('.scene-liquid .scene-poster')).toBeVisible()
})

test('a hero that never finishes cannot hold the visitor', async ({ page }) => {
  await page.route('**/fonts/inter.woff2', () => {})
  await page.goto('/', { waitUntil: 'commit' })
  await expect(overlay(page)).toBeVisible()
  await done(page)
})

test('the document releases itself if the application never loads', async ({ page }) => {
  await page.route('**/_next/static/**/*.js', route => route.abort())
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('inert', '')
  await expect(page.locator('html')).not.toHaveAttribute('data-opening', '', { timeout: 15_000 })
  await expect(page.locator('[inert]')).toHaveCount(0)
  await expect(overlay(page)).toBeHidden()
})

test('the final glyph covers every part of the viewport', async ({ page }) => {
  test.setTimeout(90_000)
  await withoutWebGL(page)
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720], [768, 1024], [390, 844], [3440, 900], [320, 1200]]) {
    await page.setViewportSize({ width, height })
    await page.addInitScript(() => sessionStorage.removeItem('yantra-opening'))
    await page.goto('/')
    // Read the transform on the last frame, before the overlay is removed.
    const uncovered = await page.evaluate(() => new Promise<number>(resolve => {
      let last: { path: SVGPathElement; matrix: DOMMatrix } | undefined
      const observer = new MutationObserver(() => {
        const path = document.querySelector<SVGPathElement>('#opening-reveal path')
        const matrix = path?.transform.baseVal.consolidate()?.matrix
        if (path && matrix) last = { path: path.cloneNode() as SVGPathElement, matrix }
        if (!path && last) {
          observer.disconnect()
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          svg.append(last.path)
          document.body.append(svg)
          const inverse = last.matrix.inverse()
          let misses = 0
          for (let x = 0; x <= 20; x++) for (let y = 0; y <= 20; y++) {
            const point = new DOMPoint(x / 20 * innerWidth, y / 20 * innerHeight).matrixTransform(inverse)
            if (!last.path.isPointInFill(point)) misses++
          }
          svg.remove()
          resolve(misses)
        }
      })
      observer.observe(document, { subtree: true, childList: true, attributes: true })
    }))
    expect(uncovered, `${width}x${height}`).toBe(0)
  }
})
