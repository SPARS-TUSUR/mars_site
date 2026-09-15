import { beforeEach, expect, it } from 'vitest'
import { readAnalyticsConsent, shouldLoadAnalytics, writeAnalyticsConsent } from './consent'

beforeEach(() => window.localStorage.clear())
it('defaults to unknown and persists explicit choices', () => {
  expect(readAnalyticsConsent()).toBe('unknown')
  writeAnalyticsConsent('rejected')
  expect(readAnalyticsConsent()).toBe('rejected')
})

it('allows Metrica on consent or Yandex debug checks', () => {
  expect(shouldLoadAnalytics()).toBe(false)
  window.history.replaceState({}, '', '/?_ym_debug=2')
  expect(shouldLoadAnalytics()).toBe(true)
  window.history.replaceState({}, '', '/?_ym_status-check=112657374&_ym_lang=ru')
  expect(shouldLoadAnalytics()).toBe(true)
  window.history.replaceState({}, '', '/')
  writeAnalyticsConsent('accepted')
  expect(shouldLoadAnalytics()).toBe(true)
})
