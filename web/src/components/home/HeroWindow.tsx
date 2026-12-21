'use client'

import Image from 'next/image'
import { useRef, useState, type PointerEvent } from 'react'

import { Fractionation } from './Fractionation'
import styles from './HeroWindow.module.css'

export function HeroWindow() {
  const viewer = useRef<HTMLDialogElement>(null)

  const [active, select] = useState(0)
  const [expanded, setExpanded] = useState(false)
  function expand() {
    setExpanded(true)
    viewer.current?.showModal()
  }

  function reflect(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const surface = event.currentTarget
    const rect = surface.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
    surface.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`)
    surface.style.setProperty('--tilt-y', `${(x - 0.5) * 10}deg`)
    surface.style.setProperty('--shine-x', `${x * 100}%`)
    surface.style.setProperty('--shine-y', `${y * 100}%`)
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    for (const prop of ['--tilt-x', '--tilt-y', '--shine-x', '--shine-y']) {
      event.currentTarget.style.removeProperty(prop)
    }
  }

  return (
    <>
      <div className={styles.surface} onPointerMove={reflect} onPointerLeave={reset} onPointerCancel={reset}>
        <figure className={`app-window ${styles.glass}`}>
          <div className={styles.bar}>
            <Image
              className={styles.mark}
              src="/images/branding/orphys-mark-v1.svg"
              alt=""
              width={24}
              height={24}
              unoptimized
            />
            <span>Блок фракционирования</span>
            <button type="button" aria-label="Увеличить схему" onClick={expand}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6" />
              </svg>
            </button>
          </div>
          <Fractionation active={active} select={select} expand={expand} />
        </figure>
      </div>
      <dialog
        ref={viewer}
        onClose={() => setExpanded(false)}
        aria-label="Блок фракционирования"
        className={styles.viewer}
        onClick={(event) => {
          if (event.target === event.currentTarget) viewer.current?.close()
        }}
      >
        <div className={styles.bar}>
          Блок фракционирования
          <button type="button" aria-label="Закрыть схему" onClick={() => viewer.current?.close()}>
            ×
          </button>
        </div>
        {expanded && <Fractionation active={active} select={select} />}
      </dialog>
    </>
  )
}
