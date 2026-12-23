import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

// The opening has its own tests; here it has already been seen this session.
test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('yantra-opening', 'seen')))

const pages = [
  ['/', 'home', /Intelligence\s*in Motion/],
  ['/product', 'product', /Runtime architecture/],
  ['/documentation', 'documentation', /Getting started/],
  ['/developers', 'developers', /Build around the runtime/],
] as const

const viewports = [
  ['desktop', { width: 1280, height: 900 }],
  ['tablet', { width: 768, height: 1024 }],
  ['mobile', { width: 390, height: 844 }],
] as const

for (const [device, viewport] of viewports) {
  test.describe(device, () => {
    test.use({ viewport })
    for (const [path, name, heading] of pages) {
      test(`${name} renders without horizontal overflow or broken images`, async ({ page }) => {
        const errors: string[] = []
        page.on('pageerror', (error) => errors.push(error.message))
        const response = await page.goto(path)
        expect(response?.ok()).toBe(true)
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toHaveText(heading)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all([...document.images].map((image) => {
            image.loading = 'eager'
            return image.decode()
          }))
        })
        expect(errors).toEqual([])
        const screenshotDir = process.env.YANTRA_SCREENSHOTS
        if (screenshotDir) {
          await mkdir(screenshotDir, { recursive: true })
          await page.screenshot({ path: `${screenshotDir}/${name}-${device}.png`, fullPage: true, animations: 'disabled' })
        }
      })
    }
  })
}

test('mobile navigation opens by keyboard and reaches documentation', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  // WebKit, like Safari by default, reaches links with Option+Tab.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.getByLabel('Navigation menu').focus()
  await page.keyboard.press('Enter')
  const primary = page.getByRole('navigation', { name: 'Primary' })
  await primary.getByText('Documentation').focus()
  await page.keyboard.press('Escape')
  await expect(primary).toBeHidden()
  await expect(page.getByLabel('Navigation menu')).toBeFocused()
  await page.keyboard.press('Enter')
  await primary.getByText('Documentation').click()
  await expect(page).toHaveURL(/\/documentation\/?$/)
  await expect(page.getByRole('heading', { name: 'Getting started.' })).toBeVisible()
})

test('the model gateway renders readable annotations without controls', async ({ page }) => {
  await page.goto('/')
  const gateway = page.locator('.gateway')
  await expect(gateway.getByRole('list', { name: 'Model adapters' }).getByRole('listitem')).toHaveCount(8)
  await expect(gateway.getByText('Ollama', { exact: true })).toBeVisible()
  await expect(gateway.locator('button, a, select, input, [tabindex]')).toHaveCount(0)
})

test('execution playback changes the visible state', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Policy', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Action authorized' })).toBeVisible()
  await page.getByRole('button', { name: 'Request', exact: true }).click()
  await page.getByRole('button', { name: 'Play run' }).click()
  await expect(page.getByRole('heading', { name: 'Action proposed' })).toBeVisible()
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Resume run' })).toBeVisible()
})

test('reduced motion retains the sculpture poster without a render loop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.scene-liquid .scene-poster')).toBeVisible()
  await expect(page.locator('.scene-visual canvas')).toHaveCount(0)
  await page.locator('.prism-stage').scrollIntoViewIfNeeded()
  await expect(page.locator('.prism-poster')).toBeVisible()
  await expect(page.locator('.prism-stage canvas')).toHaveCount(0)
})

test('home content is available without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Follow an agent run.' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Model adapters' }).getByText('Ollama')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Source setup' })).toHaveAttribute('href', '/documentation#install')
  await page.close()
})

for (const [path, name] of pages) {
  test(`${name} passes automated accessibility checks`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path)
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(report.violations).toEqual([])
  })
}

test('WebGL failure keeps the fallback and all hero links usable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      return type.startsWith('webgl') ? null : Reflect.apply(getContext, this, [type, ...args])
    } as typeof getContext
  })
  await page.goto('/')
  await expect(page.locator('.scene-liquid .scene-poster')).toBeVisible()
  await page.getByRole('link', { name: 'Explore the runtime' }).click()
  await expect(page).toHaveURL(/#architecture$/)
  await expect(page.getByRole('heading', { name: 'Follow an agent run.' })).toBeInViewport()
  await page.locator('.prism-stage').scrollIntoViewIfNeeded()
  await expect(page.locator('.prism-poster')).toBeVisible()
})

test('every same-site navigation target resolves to a route or heading', async ({ page, baseURL }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const checked = new Set<string>()
  for (const [path] of pages) {
    await page.goto(path)
    const links = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href))
    for (const link of links) {
      const target = new URL(link)
      if (target.origin !== new URL(baseURL!).origin || checked.has(link)) continue
      checked.add(link)
      const response = await page.request.get(link)
      expect(response.ok(), link).toBe(true)
      if (target.hash) expect(await response.text(), link).toContain(`id="${decodeURIComponent(target.hash.slice(1))}"`)
    }
  }
})

test('static artwork is keyboard accessible and persists on reload', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /pause motion|enable motion|continue motion/i })).toHaveCount(0)
  const preferences = page.getByText('Display preferences', { exact: true })
  const artwork = page.getByRole('checkbox', { name: 'Use static artwork' })
  await preferences.focus()
  await page.keyboard.press('Enter')
  await artwork.focus()
  await page.keyboard.press('Space')
  await expect(artwork).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-static-artwork', '')
  await expect(page.locator('.scene-visual canvas')).toHaveCount(0)
  await page.locator('.prism-stage').scrollIntoViewIfNeeded()
  await expect(page.locator('.prism-poster')).toBeVisible()
  await expect(page.locator('.prism-stage canvas')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-static-artwork', '')
  await preferences.click()
  await expect(artwork).toBeChecked()
  await artwork.uncheck()
  await expect(page.locator('html')).not.toHaveAttribute('data-static-artwork', '')
})

test('the brand reads यंत्र; English YANTRA stays technical and searchable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of [...pages.map(([path]) => path), '/no-such-page']) {
    await page.goto(path)
    await expect(page).toHaveTitle(/यंत्र \(YANTRA\)/)
    await expect(page.getByRole('banner').getByRole('link', { name: 'यंत्र, YANTRA home' }).locator('svg')).toBeVisible()
    // Visible prose, with commands, code and sample output taken out.
    const prose = await page.locator('body').evaluate(body => {
      const copy = body.cloneNode(true) as HTMLElement
      copy.querySelectorAll('script, pre, code').forEach(node => node.remove())
      return copy.textContent
    })
    expect(prose, path).not.toMatch(/yantra/i)
  }
})
