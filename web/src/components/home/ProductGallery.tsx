'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Reveal } from '@/components/ui/Reveal'

const views = [
  { id: 'signals', label: 'Анализ сигналов', title: 'Осциллограммы и результаты', copy: 'Сопоставляйте переходные процессы и параметры модели в реальном времени.', src: '/images/examples/orphys-rlc-signals-v2.webp', alt: 'Осциллограммы переходных процессов в ORPHYS', width: 1500, height: 806, light: false },
  { id: 'system', label: 'Схема системы', title: 'Единая инженерная модель', copy: 'Работайте со структурой системы и связями между компонентами в одном пространстве.', src: '/images/examples/orphys-rlc-object-v1.webp', alt: 'Схема моделируемой системы в ORPHYS', width: 1500, height: 806, light: false },
  { id: 'light', label: 'Светлая тема', title: 'Логические модели', copy: 'Стройте и проверяйте алгоритмы визуально в светлом оформлении интерфейса.', src: '/images/examples/orphys-avo-logic-light-v1.webp', alt: 'Логическая модель в светлой теме ORPHYS', width: 1200, height: 760, light: true },
]

export function ProductGallery() {
  const [activeId, setActiveId] = useState(views[0].id)
  const active = views.find((view) => view.id === activeId) ?? views[0]

  return (
    <section className="section product-gallery" id="interface">
      <div className="shell">
        <Reveal className="section-heading"><p className="eyebrow">Интерфейс</p><h2>Модель и результаты всегда перед глазами</h2><p>Выберите рабочее представление — интерфейс останется единым и предсказуемым.</p></Reveal>
        <div className="product-gallery__layout">
          <div className="product-gallery__tabs" aria-label="Представления интерфейса">
            {views.map((view, index) => <button aria-label={view.label} aria-pressed={view.id === active.id} onClick={() => setActiveId(view.id)} type="button" key={view.id}><span>0{index + 1}</span><strong>{view.label}</strong></button>)}
          </div>
          <Reveal className={`gallery-stage${active.light ? ' gallery-stage--light' : ''}`}>
            {active.light && <span className="gallery-stage__theme">Светлая тема</span>}
            <Image key={active.id} src={active.src} alt={active.alt} width={active.width} height={active.height} unoptimized />
            <div className="gallery-stage__caption"><strong>{active.title}</strong><span>{active.copy}</span></div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
