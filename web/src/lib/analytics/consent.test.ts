import { beforeEach, expect, it } from 'vitest'
import { readAnalyticsConsent, writeAnalyticsConsent } from './consent'

beforeEach(() => window.localStorage.clear())
it('defaults to unknown and persists explicit choices', () => {
  expect(readAnalyticsConsent()).toBe('unknown')
  writeAnalyticsConsent('rejected')
  expect(readAnalyticsConsent()).toBe('rejected')
})
