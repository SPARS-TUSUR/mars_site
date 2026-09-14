import { expect, test } from '@playwright/test'

test('CMS presents the administrator login', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveTitle(/СМ МАРС/)
  await expect(page.locator('input[type="email"]')).toBeVisible()
  await expect(page.locator('input[type="password"]')).toBeVisible()
  if (process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD) {
    await page.locator('input[type="email"]').fill(process.env.E2E_ADMIN_EMAIL)
    await page.locator('input[type="password"]').fill(process.env.E2E_ADMIN_PASSWORD)
    await page.getByRole('button', { name: /войти/i }).click()
    await expect(page.getByRole('heading', { name: /управление сайтом/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /новая версия дистрибутива/i })).toBeVisible()
  }
})
