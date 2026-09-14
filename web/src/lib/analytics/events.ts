import { readAnalyticsConsent } from './consent'

export type AnalyticsGoal = 'download_form_open' | 'download_form_submit' | 'distribution_download' | 'document_download' | 'video_start' | 'contact_open' | 'content_filter'

declare global {
  interface Window {
    ym?: ((id: number, method: string, goal?: string | Record<string, unknown>, params?: Record<string, unknown>) => void) & { a?: IArguments[]; l?: number }
    __MARS_METRICA_ID__?: number
  }
}

export function trackGoal(goal: AnalyticsGoal) {
  if (typeof window === 'undefined' || readAnalyticsConsent() !== 'accepted') return
  const id = window.__MARS_METRICA_ID__
  if (id && window.ym) window.ym(id, 'reachGoal', goal)
}
