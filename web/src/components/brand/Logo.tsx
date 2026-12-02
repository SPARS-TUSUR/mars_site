import Link from 'next/link'

export function Logo() {
  return (
    <Link className="brand" href="/" aria-label="ORPHYS — главная">
      <img className="brand__logo" src="/images/branding/orphys-silver-v1.svg" width="566" height="116" alt="ORPHYS — Среда инженерного моделирования" />
    </Link>
  )
}
