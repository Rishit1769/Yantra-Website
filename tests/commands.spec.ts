import { expect, test, type Page } from '@playwright/test'
import { quickstart } from '../components/product-content'

// The opening has its own tests; here it has already been seen this session.
test.beforeEach(({ page }) => page.addInitScript(() => sessionStorage.setItem('yantra-opening', 'seen')))

const routes = ['/', '/product', '/developers', '/documentation']
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText())

// Only Chromium has a write permission. WebKit writes on a click without one.
test.use({ permissions: async ({ browserName }, provide) => provide(browserName === 'chromium' ? ['clipboard-read', 'clipboard-write'] : ['clipboard-read']) })

for (const route of routes) {
  test(`every command on ${route} copies exactly what it shows`, async ({ page }) => {
    await page.goto(route)
    const stray = await page.locator('main pre, main code').evaluateAll(nodes =>
      nodes.filter(node => !node.closest('[data-command], [data-output]')).map(node => node.textContent))
    expect(stray).toEqual([])
    for (const block of await page.locator('[data-command]').all()) {
      const shown = await block.locator('code').evaluate(node => node.textContent)
      await block.getByRole('button', { name: /^Copy/ }).click()
      await expect(block.getByRole('status')).toHaveText('Copied to clipboard.')
      expect(await clipboard(page)).toBe(shown)
    }
  })
}

test('the quickstart copies in order and special characters survive', async ({ page }) => {
  await page.goto('/developers')
  await page.getByRole('button', { name: 'Copy all: Source checkout' }).click()
  await expect.poll(() => clipboard(page)).toBe(quickstart)
  await page.getByRole('button', { name: 'Copy: Tool registry excerpt' }).click()
  await expect.poll(() => clipboard(page)).toBe(`from yantra.tools import ToolRegistry

# tool is a ToolDefinition from your application.
registry = ToolRegistry()
registry.register(tool)
schema = registry.export_provider_schemas()[0]`)
})

test('copy works from the keyboard, resets, and can be repeated', async ({ page }) => {
  await page.goto('/documentation')
  const button = page.getByRole('button', { name: 'Copy: uv run yantra doctor' })
  const block = page.locator('[data-command]', { has: button })
  await button.focus()
  for (const key of ['Enter', 'Space']) {
    await page.evaluate(() => navigator.clipboard.writeText(''))
    await page.keyboard.press(key)
    await expect.poll(() => clipboard(page)).toBe('uv run yantra doctor')
    await expect(block.getByRole('status')).toHaveText('Copied to clipboard.')
  }
  await expect(block.getByRole('status')).toHaveText('', { timeout: 3000 })
  await expect(button).toBeFocused()
})

for (const [reason, stub] of [
  ['permission is denied', () => { navigator.clipboard.writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError')) }],
  ['the API is missing', () => { Object.defineProperty(navigator, 'clipboard', { value: undefined }) }],
] as const) {
  test(`when ${reason}, no success is shown and the text is selected`, async ({ page }) => {
    await page.addInitScript(stub)
    await page.goto('/developers')
    const block = page.locator('[data-command]').first()
    await block.getByRole('button').click()
    await expect(block.getByRole('status')).toHaveText('Copy failed. The text is selected, so copy it manually.')
    await expect(block.getByText('Copied', { exact: true })).toHaveCount(0)
    expect(await page.evaluate(() => getSelection()?.toString())).toBe(quickstart)
  })
}

test('a failed inline copy stays inside a narrow page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')) })
  await page.goto('/documentation')
  const block = page.locator('#troubleshooting [data-command]').first()
  await block.getByRole('button').click()
  const message = block.getByRole('status')
  await expect(message).toContainText('Copy failed')
  const box = (await message.boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  expect((await block.boundingBox())!.height).toBeLessThan(120)
})

test('mobile keeps touch targets large and long commands inside the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const route of routes) {
    await page.goto(route)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    for (const button of await page.locator('[data-command] button').all()) {
      const box = (await button.boundingBox())!
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      expect(box.x + box.width).toBeLessThanOrEqual(320)
    }
  }
})
