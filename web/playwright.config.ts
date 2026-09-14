import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000',
    extraHTTPHeaders: process.env.PLAYWRIGHT_HOST_HEADER ? { Host: process.env.PLAYWRIGHT_HOST_HEADER } : undefined,
    ignoreHTTPSErrors: Boolean(process.env.PLAYWRIGHT_IGNORE_HTTPS_ERRORS),
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: { args: process.env.PLAYWRIGHT_RESOLVE_HOST ? [`--host-resolver-rules=MAP ${process.env.PLAYWRIGHT_RESOLVE_HOST}`] : [] } } }],
})
