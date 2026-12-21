'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Logo } from '../brand/Logo'
import { MobileMenu, type NavigationItem } from './MobileMenu'

export type HeaderSettings = { navigation?: NavigationItem[] | null }

const fallbackNavigation: NavigationItem[] = [
  { label: 'Возможности', href: '/capabilities/' },
  { label: 'Примеры', href: '/examples' },
  { label: 'Решения', href: '/projects' },
  { label: 'Материалы', href: '/materials' },
  { label: 'Справка', href: '/help/' },
  { label: 'Контакты', href: '/contacts/' },
]

export function SiteHeader({ settings }: { settings?: HeaderSettings }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.orphysReady = 'true'
    window.dispatchEvent(new Event('orphys:ready'))
  }, [])
  const items = [...(settings?.navigation?.length ? settings.navigation : fallbackNavigation)].map((item) => ({ ...item, label: item.href === '/projects' ? 'Решения' : item.label, href: item.href.replace(/^\/(capabilities|contacts|download|privacy|help)(?=$|[?#])/, '/$1/') }))
  if (!items.some((item) => item.href.replace(/\/$/, '') === '/examples')) {
    const capabilitiesIndex = items.findIndex((item) => item.href.replace(/\/$/, '') === '/capabilities')
    items.splice(capabilitiesIndex + 1, 0, { label: 'Примеры', href: '/examples' })
  }

  return (
    <>
      <header className="site-header">
        <div className="shell site-header__inner">
          <Logo />
          <nav className="desktop-nav" aria-label="Основная навигация">
            {items.map((item, index) => <Link href={item.href} key={`${item.href}-${index}`}>{item.label}</Link>)}
          </nav>
          <div className="site-header__actions">
            <Link className="button button--small button--outline desktop-download" href="/download/">Скачать</Link>
            <button className="menu-button" type="button" aria-label="Открыть меню" onClick={() => setOpen(true)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu items={items} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
