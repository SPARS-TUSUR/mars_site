'use client'

import Image from 'next/image'
import { fractionationScheme } from './Fractionation'
import s from './Showcase.module.css'

const cases = [
  [
    'Инженерные предприятия',
    'Фракционирование углеводородов',
    'Проследите путь продукта от колонны до готовой фракции через конденсатор, ёмкость и насосы.',
    'fractionation', '#interface', 'Рассмотреть схему',
  ],
  [
    'Университеты и лаборатории',
    'Лабораторная работа по электротехнике',
    'Измените сопротивление в RLC-цепи и сравните пики напряжения на конденсаторе.',
    'coil', '#lesson-damping', 'Сравнить два режима',
  ],
  [
    'Разработчики систем управления',
    'Настройка ПИД-регулятора',
    'Задайте температуру на выходе воздушного охладителя и проследите, как регулятор управляет вентилятором.',
    'pid', '#lesson-avo', 'Открыть урок',
  ],
]
export function UseCases() {
  return (
    <section className={`section ${s.applications}`}>
      <div className="shell">
        <p className="eyebrow">Применение</p>
        <h2 className={s.title}>Какие задачи решают в ORPHYS</h2>
        {cases.map(([who, task, description, image, href, action]) => (
          <a
            key={image}
            href={href}
            className={s.caseRow}
            onClick={() => {
              if (location.hash === href) window.dispatchEvent(new HashChangeEvent('hashchange'))
            }}
          >
            <h3>{who}</h3>
            <div className={s.detail}>
              {image === 'fractionation' ? (
                <svg viewBox="325 187 535 217.34" role="img" aria-label={task}>
                  <image href={fractionationScheme} width="990" height="600" />
                </svg>
              ) : (
                <Image src={`/images/home/${image}.webp`} width={640} height={260} alt={task} unoptimized />
              )}
            </div>
            <div>
              <strong>{task}</strong>
              <p>{description}</p>
              <span className={s.openCase}>{action} →</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
