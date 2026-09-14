'use client'

import { trackGoal } from '@/lib/analytics/events'

export function DocumentLink({ href, filename }: { href: string; filename?: string | null }) {
  return <a className="document-link" href={href} download onClick={() => trackGoal('document_download')}><span>↓</span><div><strong>Скачать материал</strong><small>{filename || 'Файл'}</small></div></a>
}
