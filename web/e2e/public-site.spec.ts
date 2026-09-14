import { expect, test } from '@playwright/test'

test('public home and main content routes remain usable', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('моделирования')
  await expect(page.getByRole('link', { name: /скачать марс/i })).toHaveAttribute('href', '/download')
  for (const route of ['/materials', '/projects', '/help', '/examples', '/contacts']) {
    const response = await page.goto(route)
    if (!response) throw new Error(`No response for ${route}`)
    expect(response.ok(), `${route} should respond successfully`).toBeTruthy()
  }
})

test('legacy URLs redirect to their current section', async ({ page }) => {
  await page.goto('/publications.html')
  await expect(page).toHaveURL(/\/materials\/?$/)
})
