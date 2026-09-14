import { expect, test } from '@playwright/test'

test('Metrica is absent until analytics consent', async ({ page }) => {
  let requests = 0
  await page.route('**/api/globals/site-settings?depth=0', (route) => route.fulfill({ contentType: 'application/json', body: '{"yandexMetricaId":"12345678"}' }))
  await page.route('https://mc.yandex.ru/**', async (route) => { requests += 1; await route.abort() })
  await page.goto('/')
  expect(requests).toBe(0)
  await page.getByRole('button', { name: /разрешить аналитику/i }).click()
  await expect.poll(() => requests).toBeGreaterThan(0)
})
