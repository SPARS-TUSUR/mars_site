import Link from 'next/link'

export function Logo() {
  return (
    <Link className="brand" href="/" aria-label="СМ МАРС — главная">
      <svg className="brand__mark" viewBox="0 0 42 42" aria-hidden="true">
        <rect x="1" y="1" width="40" height="40" rx="12" />
        <path d="M11 29V13l10 10 10-10v16M6 21h5m20 0h5" />
        <circle cx="6" cy="21" r="2" />
        <circle cx="36" cy="21" r="2" />
      </svg>
      <span className="brand__copy"><strong>МАРС</strong><small>среда моделирования</small></span>
    </Link>
  )
}
