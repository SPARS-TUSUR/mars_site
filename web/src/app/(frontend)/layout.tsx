import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { ConsentBanner } from '@/components/analytics/ConsentBanner'
import { YandexMetrica } from '@/components/analytics/YandexMetrica'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'СМ МАРС — среда моделирования', template: '%s — СМ МАРС' },
  description: 'Среда многоуровневого моделирования технических систем, алгоритмов управления и HIL-сценариев.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body><SiteHeader /><div className="page">{children}</div><SiteFooter /><ConsentBanner /><YandexMetrica counterId={process.env.NEXT_PUBLIC_YANDEX_METRICA_ID} /></body>
    </html>
  )
}
