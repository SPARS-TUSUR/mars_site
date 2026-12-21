'use client'

import Image from 'next/image'
import { useRef, type PointerEvent } from 'react'

import styles from './HeroWindow.module.css'

const scheme = '/images/examples/fractionation-aero-v2.webp'
const description = 'Интерфейс ORPHYS с колонной фракционирования и обвязкой'

export function HeroWindow() {
  const viewer = useRef<HTMLDialogElement>(null)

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
            <button type="button" aria-label="Увеличить схему" onClick={() => viewer.current?.showModal()}>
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
          <Image
            className={styles.scheme}
            src={scheme}
            alt={description}
            width={4296}
            height={2604}
            priority
            onClick={() => viewer.current?.showModal()}
          />
          <figcaption className={styles.comparison}>
            <div className={styles.heading}>
              <strong>Температура потоков, °C</strong>
              <span>Номинальный режим</span>
            </div>
            <table aria-label="Сравнение температур с проектными данными при нагрузке 100 %, время 5 с">
              <thead>
                <tr>
                  <th scope="col">Поток</th>
                  <th scope="col">Проект</th>
                  <th scope="col">ORPHYS</th>
                  <th scope="col">Δ, °C</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Верх колонны</th>
                  <td>46,83</td>
                  <td>46,853</td>
                  <td>+0,023</td>
                </tr>
                <tr>
                  <th scope="row">Куб колонны</th>
                  <td>101,78</td>
                  <td>102,245</td>
                  <td>+0,465</td>
                </tr>
              </tbody>
            </table>
          </figcaption>
        </figure>
      </div>
      <dialog
        ref={viewer}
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
        <div className={`${styles.scroll} app-window__media`}>
          <Image src={scheme} alt="Увеличенная схема колонны фракционирования" width={4296} height={2604} />
        </div>
      </dialog>
    </>
  )
}
