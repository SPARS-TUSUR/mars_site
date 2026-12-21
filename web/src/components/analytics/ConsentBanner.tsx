'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { readAnalyticsConsent, writeAnalyticsConsent } from '@/lib/analytics/consent'

export function ConsentBanner() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const initial = window.setTimeout(() => setOpen(readAnalyticsConsent() === 'unknown'), 0)
    const reopen = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('[data-consent-settings]')) setOpen(true)
    }
    document.addEventListener('click', reopen)
    return () => { window.clearTimeout(initial); document.removeEventListener('click', reopen) }
  }, [])
  if (!open) return null
  const choose = (value: 'accepted' | 'rejected') => { writeAnalyticsConsent(value); setOpen(false) }
  return <aside className="consent-banner" aria-label="Настройки аналитики"><div><strong>Аналитика сайта</strong><p>Метрика помогает понять, какие материалы полезны. Она включится только с вашего согласия. Подробнее в <Link href="/privacy/">политике конфиденциальности</Link>.</p></div><div className="consent-banner__actions"><button onClick={() => choose('rejected')}>Только необходимые</button><button className="button button--primary" onClick={() => choose('accepted')}>Разрешить аналитику</button></div></aside>
}
