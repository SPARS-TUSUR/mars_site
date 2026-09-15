import { expect, test } from '@playwright/test'

test('mobile layout has working navigation and no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  await page.getByRole('button', { name: /открыть меню/i }).click()
  await expect(page.getByRole('navigation', { name: /мобильная/i })).toBeVisible()
})

test('reduced motion disables long animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const duration = await page.locator('.app-window--hero').evaluate((element) => getComputedStyle(element).animationDuration)
  expect(Number.parseFloat(duration)).toBeLessThanOrEqual(.001)
})

test('desktop hero keeps copy clear of the product window and avoids perpetual motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')
  const [copy, visual] = await Promise.all([
    page.locator('.hero h1').boundingBox(),
    page.locator('.hero__visual').boundingBox(),
  ])
  expect(copy).not.toBeNull()
  expect(visual).not.toBeNull()
  expect(copy!.x + copy!.width).toBeLessThanOrEqual(visual!.x)
  const headingFits = await page.locator('.hero h1').evaluate((element) => element.scrollWidth <= element.clientWidth)
  expect(headingFits).toBe(true)
  const animation = await page.locator('.app-window--hero').evaluate((element) => getComputedStyle(element).animationName)
  expect(animation).toBe('none')
})

test('sticky header leaves anchored sections visible and product gallery is interactive', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/')

  const headerHeight = await page.locator('.site-header__inner').evaluate((element) => element.getBoundingClientRect().height)
  const scrollMargin = await page.locator('#capabilities').evaluate((element) => Number.parseFloat(getComputedStyle(element).scrollMarginTop))
  expect(headerHeight).toBeLessThanOrEqual(84)
  expect(scrollMargin).toBeGreaterThanOrEqual(headerHeight + 20)

  await expect(page.locator('.capability-card__visual')).toHaveCount(4)
  const visualPaths = await page.locator('.capability-card__visual').evaluateAll((elements) => elements.map((element) => element.innerHTML))
  expect(new Set(visualPaths).size).toBe(4)

  for (const name of ['Схема системы', 'Светлая тема', 'Анализ сигналов']) {
    await page.getByRole('button', { name }).click()
    const image = page.locator('.gallery-stage img')
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
  }
})
