'use client'

import Image from 'next/image'
import { useRef, useLayoutEffect } from 'react'
import s from './Fractionation.module.css'

// Verified nominal point at 5 s. Coordinates on the uncropped Aero canvas, in percent.
const units = [
  {
    name: 'Колонна',
    x: 14.9,
    y: 43,
    w: 6,
    h: 16,
    detail: 'Смесь разделяется на тарелках колонны. Пропан уходит с верхним потоком.',
    rows: [
      ['Верх колонны, °C', '46,83', '46,853', '+0,023'],
      ['Куб колонны, °C', '101,78', '102,245', '+0,465'],
    ],
  },
  {
    name: 'Конденсатор',
    x: 27.2,
    y: 28,
    w: 8,
    h: 9,
    detail: 'Воздух охлаждает пары из колонны. Образовавшаяся жидкость поступает в ёмкость.',
    rows: [
      ['Тепловая нагрузка, МВт', '21,948', '21,907', '−0,041'],
      ['На выходе, °C', '44,39', '44,519', '+0,129'],
    ],
  },
  {
    name: 'Ёмкость орошения',
    x: 47,
    y: 38,
    w: 12,
    h: 9,
    detail: 'Часть конденсата возвращается в колонну на орошение. Остальное идёт на охлаждение.',
    rows: [
      ['В ёмкости, °C', '44,38', '44,511', '+0,131'],
      ['Уровень, м', '1,90', '1,900', '0,000'],
    ],
  },
  {
    name: 'Охладитель',
    x: 78.3,
    y: 48.6,
    w: 8,
    h: 9,
    detail: 'Поток продукта охлаждается воздухом перед выходом из установки.',
    rows: [
      ['Тепловая нагрузка, МВт', '0,86504', '0,90671', '+0,04167'],
      ['На выходе, °C', '36,00', '36,173', '+0,173'],
    ],
  },
  {
    name: 'Ребойлер',
    x: 14.9,
    y: 85.5,
    w: 8,
    h: 9,
    detail: 'Горячее масло нагревает жидкость из куба. Пар возвращается в колонну.',
    rows: [
      ['Тепловая нагрузка, МВт', '24,60', '24,650', '+0,050'],
      ['Масло на выходе, °C', '130,0', '129,911', '−0,089'],
    ],
  },
]
export const fractionationScheme = '/images/examples/fractionation-aero-v2.webp'
type Props = {
  active: number
  select: (index: number) => void
  expand?: () => void
}

export function Fractionation({ active, select, expand }: Props) {
  const unit = units[active]
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!expand) centerUnit(scroller.current, active)
  }, [expand, active])
  function pick(index: number) {
    select(index)
  }
  return (
    <>
      <div ref={scroller} className={expand ? s.preview : s.scroll}>
        <div className={s.canvas}>
          <Image
            src={fractionationScheme}
            alt={
              expand
                ? 'Интерфейс ORPHYS с колонной фракционирования и обвязкой'
                : 'Увеличенная схема колонны фракционирования'
            }
            width={4296}
            height={2604}
            priority={!!expand}
            onClick={expand}
          />
          <svg className={s.pipes} viewBox="0 0 990 600" aria-hidden="true">
            <path d="M64 258.5H130 M157 219V166.5H236 M303 166.5H370 M400 166.5H438V207 M484 249V291H498 M548 291H586 M652 291H744 M808 291H840 M870 291H926" />
          </svg>
          {units.map(({ x, y, w, h, name }, i) => (
            <button
              type="button"
              className={s.target}
              key={name}
              title={name}
              aria-label={name}
              aria-pressed={i === active}
              style={{
                left: x + '%',
                top: y + '%',
                width: w + '%',
                height: h + '%',
              }}
              onClick={() => pick(i)}
            />
          ))}
        </div>
      </div>
      <div className={s.controls}>
        <div className={s.header}>
          <select
            aria-label="Аппарат на схеме"
            value={active}
            onChange={(e) => pick(Number(e.currentTarget.value))}
          >
            {units.map(({ name }, i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
          <span>Номинальный режим</span>
        </div>
        <div aria-live="polite" key={unit.name} className={s.results}>
          <p>{unit.detail}</p>
          <table aria-label={unit.name + ' — сравнение с проектом при номинальной нагрузке через 5 с'}>
            <thead>
              <tr>
                {['Показатель', 'Проект', 'ORPHYS', 'Δ'].map((name) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {unit.rows.map(([name, project, value, diff]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{project}</td>
                  <td>{value}</td>
                  <td>{diff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function centerUnit(el: HTMLDivElement | null, index: number) {
  if (!el) return
  el.scrollLeft = (el.scrollWidth * units[index].x) / 100 - el.clientWidth / 2
  el.scrollTop = (el.scrollHeight * units[index].y) / 100 - el.clientHeight / 2
}
