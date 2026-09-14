'use client'

export function DocumentLink({ href, filename }: { href: string; filename?: string | null }) {
  return <a className="document-link" href={href} download><span>↓</span><div><strong>Скачать материал</strong><small>{filename || 'Файл'}</small></div></a>
}
