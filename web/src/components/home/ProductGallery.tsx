'use client'

import Image from 'next/image'
import { useRef, useState, useEffect } from 'react'
import { fractionationScheme } from './Fractionation'
import s from './Showcase.module.css'

const views = [
  [
    'equipment',
    'Схема системы',
    'Блок фракционирования',
    'Часть конденсата возвращается в колонну. Остальное насосы подают в охладитель.',
  ],
  [
    'control',
    'Логическая модель',
    'Контур управления',
    'ПИ-регулятор корректирует управляющий сигнал с учётом обратной связи.',
  ],
  [
    'signals',
    'Анализ сигналов',
    'Переходный процесс',
    'На осциллограмме видно, как после замыкания ключа затухают колебания напряжения.',
  ],
] as const

export function ProductGallery() {
  const [index, setIndex] = useState(0)
  const [focused, focus] = useState(false)
  useEffect(() => {
    const reset = () => {
      if (location.hash === '#interface') { setIndex(0); focus(false) }
    }
    window.addEventListener('hashchange', reset)
    return () => window.removeEventListener('hashchange', reset)
  }, [])
  const viewer = useRef<HTMLDialogElement>(null)
  const [id, label, title, description] = views[index]
  const isScheme = id === 'equipment'
  const src = isScheme ? fractionationScheme : '/images/home/' + id + '.webp'
  const dimensions = isScheme ? { width: 4296, height: 2604 } : { width: 1500, height: 900 }
  return (
    <section className={`section ${s.gallery}`} id="interface">
      <div className="shell">
        <div className={s.galleryHead}>
          <div>
            <p className="eyebrow">Интерфейс</p>
            <h2 className={s.title}>Внутри ORPHYS</h2>
          </div>
          <div className={s.tabs} role="group" aria-label="Представления интерфейса">
            {views.map(([key, name], i) => (
              <button type="button" aria-pressed={i === index} key={key} onClick={() => { setIndex(i); focus(false) }}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <figure>
          <button
            type="button"
            className={s.screen}
            onClick={() => viewer.current?.showModal()}
            aria-label={`Увеличить снимок — ${label}`}
          >
            <div className={s.lens} data-view={id} data-focused={focused}>
            <Image key={id} src={src} {...dimensions} alt={title} unoptimized />
            <i aria-hidden="true" key={id + '-focus'} className={s.focus} data-view={id} />
            </div>
            <span aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" />
              </svg>
            </span>
          </button>
          <figcaption className={s.caption} aria-live="polite">
            <strong>{title}</strong>
            <span>{description}</span>
            <button type="button" className={s.inspect} aria-pressed={focused} onClick={() => focus(!focused)}>
              {focused ? 'Общий вид' : ['Приблизить колонну', 'Приблизить регулятор', 'Приблизить график'][index]}
            </button>
          </figcaption>
        </figure>
        <dialog
          ref={viewer}
          aria-label={title}
          className={s.modal}
          onClick={(e) => {
            if (e.target === e.currentTarget) viewer.current?.close()
          }}
        >
          <div className={s.readout}>
            <b>{isScheme ? title : label}</b>
            <button type="button" aria-label="Закрыть снимок" onClick={() => viewer.current?.close()}>
              ×
            </button>
          </div>
          <div className={s.pan} data-view={id} key={id}>
            <Image src={src} alt={`Увеличенный снимок — ${title}`} {...dimensions} unoptimized />
          </div>
        </dialog>
      </div>
    </section>
  )
}
