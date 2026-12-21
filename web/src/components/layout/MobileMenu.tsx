'use client'

import Link from 'next/link'
import { useEffect, useRef, type KeyboardEvent } from 'react'

export type NavigationItem = { label: string; href: string }

export function MobileMenu({ items, open, onClose }: { items: NavigationItem[]; open: boolean; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null)
  const download = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement
    closeButton.current?.focus()
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [open])

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'Tab') {
      const first = closeButton.current
      const last = download.current
      if (event.target === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const destination = event.shiftKey ? last : first
        destination?.focus()
      }
    }
  }

  if (!open) return null

  return (
    <div onKeyDown={navigate} className="mobile-menu" role="dialog" aria-modal="true" aria-label="Меню сайта">
      <div className="mobile-menu__top">
        <span className="eyebrow">Навигация</span>
        <button ref={closeButton} className="icon-button" type="button" aria-label="Закрыть меню" onClick={onClose}>×</button>
      </div>
      <nav aria-label="Мобильная навигация">
        {items.map((item, index) => (
          <Link href={item.href} key={`${item.href}-${index}`} onClick={onClose}>{item.label}</Link>
        ))}
      </nav>
      <Link ref={download} className="button button--primary" href="/download/" onClick={onClose}>Скачать ORPHYS</Link>
    </div>
  )
}
