'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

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

  return (
    <>
      <div className={styles.surface}>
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
