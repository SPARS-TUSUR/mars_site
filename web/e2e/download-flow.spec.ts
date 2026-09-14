import { expect, test } from '@playwright/test'

test('questionnaire gates the current distribution', async ({ page }) => {
  await page.goto('/download')
  const submit = page.getByRole('button', { name: /получить дистрибутив/i })
  await expect(submit).toBeDisabled()
  await page.getByLabel(/тип организации/i).selectOption('individual')
  await expect(page.getByLabel(/название организации/i)).toHaveCount(0)
  await page.getByLabel(/фамилия/i).fill('Тестов')
  await page.getByLabel(/^имя/i).fill('Тест')
  await page.getByLabel(/электронная почта/i).fill('e2e@example.test')
  await page.getByRole('checkbox', { name: /согласие/i }).check()
  await submit.click()
  await expect(page.getByRole('link', { name: /скачать файл/i })).toBeVisible()
})

test('private releases are unavailable through a public URL', async ({ page }) => {
  const response = await page.goto('/releases/mars-setup.exe')
  expect(response).not.toBeNull()
  expect(response!.status()).toBe(404)
})
