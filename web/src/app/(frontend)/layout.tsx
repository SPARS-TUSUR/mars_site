import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { ConsentBanner } from '@/components/analytics/ConsentBanner'
import { YandexMetrica } from '@/components/analytics/YandexMetrica'

export const metadata: Metadata = {
  verification: { google: ["fcMa-waema0bRZSrbG_luwCtE17nb9_Dpi_58a9LHJ4", "i5PS67URXa1V_JPTVwIYKW9m4RcZ5osWK4ja0fQxEnY"] },
  icons: { icon: [{ url: '/favicon.png?v=orphys-20261019', type: 'image/png', sizes: '120x120' }] },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://orphys.ru'),
  title: { default: 'ORPHYS — среда моделирования', template: '%s — ORPHYS' },
  description: 'Среда многоуровневого моделирования технических систем, алгоритмов управления и подготовки операторов.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body><SiteHeader /><div className="page">{children}</div><SiteFooter /><ConsentBanner /><YandexMetrica counterId={process.env.NEXT_PUBLIC_YANDEX_METRICA_ID} /></body>
    </html>
  )
}
