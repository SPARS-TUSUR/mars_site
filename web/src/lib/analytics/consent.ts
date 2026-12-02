export type ConsentState = 'unknown' | 'accepted' | 'rejected'
const key = 'mars.analytics-consent.v1'

export function readAnalyticsConsent(): ConsentState {
  if (typeof window === 'undefined') return 'unknown'
  const value = window.localStorage.getItem(key)
  return value === 'accepted' || value === 'rejected' ? value : 'unknown'
}

export function writeAnalyticsConsent(state: Exclude<ConsentState, 'unknown'>) {
  window.localStorage.setItem(key, state)
  window.dispatchEvent(new CustomEvent('mars:consent-change', { detail: state }))
}

export function shouldLoadAnalytics() {
  if (typeof window === 'undefined') return false
  const debug = new URLSearchParams(window.location.search).get('_ym_debug')
  return readAnalyticsConsent() === 'accepted' || debug === '1' || debug === '2' || /^\d+$/.test(new URLSearchParams(window.location.search).get('_ym_status-check') || '')
}
