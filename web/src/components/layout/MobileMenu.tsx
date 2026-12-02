'use client'

import Link from 'next/link'

export type NavigationItem = { label: string; href: string }

export function MobileMenu({ items, open, onClose }: { items: NavigationItem[]; open: boolean; onClose: () => void }) {
  if (!open) return null

  return (
    <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Меню сайта">
      <div className="mobile-menu__top">
        <span className="eyebrow">Навигация</span>
        <button className="icon-button" type="button" aria-label="Закрыть меню" onClick={onClose}>×</button>
      </div>
      <nav aria-label="Мобильная навигация">
        {items.map((item, index) => (
          <Link href={item.href} key={`${item.href}-${index}`} onClick={onClose}>{item.label}</Link>
        ))}
      </nav>
      <Link className="button button--primary" href="/download/" onClick={onClose}>Скачать ORPHYS</Link>
    </div>
  )
}
