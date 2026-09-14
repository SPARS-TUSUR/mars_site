'use client'

import { useEffect } from 'react'
import { readAnalyticsConsent } from '@/lib/analytics/consent'

function numeric(value: unknown) {
  const text = String(value || '').trim()
  return /^\d+$/.test(text) ? Number(text) : null
}

export function YandexMetrica({ counterId }: { counterId?: string }) {
  useEffect(() => {
    let disposed = false
    async function load() {
      if (readAnalyticsConsent() !== 'accepted' || document.querySelector('script[data-mars-metrica]')) return
      let id = numeric(counterId)
      if (!id) {
        try {
          const response = await fetch('/api/globals/site-settings?depth=0')
          const settings = await response.json() as { yandexMetricaId?: string }
          id = numeric(settings.yandexMetricaId)
        } catch { return }
      }
      if (!id || disposed) return
      window.__MARS_METRICA_ID__ = id
      window.ym = window.ym || function (...args: unknown[]) { (window.ym!.a = window.ym!.a || []).push(args) }
      window.ym.l = Date.now()
      window.ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true })
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://mc.yandex.ru/metrika/tag.js'
      script.dataset.marsMetrica = 'true'
      document.head.appendChild(script)
    }
    const consentChange = () => void load()
    window.addEventListener('mars:consent-change', consentChange)
    void load()
    return () => { disposed = true; window.removeEventListener('mars:consent-change', consentChange) }
  }, [counterId])
  return null
}
