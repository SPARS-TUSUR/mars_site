import Link from 'next/link'
import type { ReactNode } from 'react'

export function Button({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: 'primary' | 'outline' | 'ghost' }) {
  return <Link className={`button button--${variant}`} href={href}>{children}<span aria-hidden="true">↗</span></Link>
}
