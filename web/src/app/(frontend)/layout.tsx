import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'СМ МАРС — среда моделирования', template: '%s — СМ МАРС' },
  description: 'Среда многоуровневого моделирования технических систем, алгоритмов управления и HIL-сценариев.',
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body><SiteHeader /><div className="page">{children}</div><SiteFooter /></body>
    </html>
  )
}
