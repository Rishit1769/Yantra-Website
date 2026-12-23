import { defineConfig } from '@playwright/test'

const baseURL = process.env.YANTRA_TEST_URL ?? 'http://127.0.0.1:3180'

export default defineConfig({
  testDir: './tests',
  use: { baseURL },
  // Tests run against the production export.
  webServer: process.env.YANTRA_TEST_URL ? undefined : {
    command: 'pnpm build && PORT=3180 pnpm start',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
