'use client'

import { useState, useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { Reveal } from '@/components/ui/Reveal'
import runs from './columnRuns.json'
import paths from './nativePaths.json'
import shared from './Showcase.module.css'
import s from './Workflow.module.css'

// Native ORPHYS demo. Inlet resistance ×10, boundary 1.634 MPa ±2 kPa.
// Each run retains its own solver timestamps in minutes and measured values.
const nominal = 8
const duration = 120
type Signal = Exclude<keyof (typeof runs)[number], 'time'>
function metric(key: Signal, title: string, unit: string, digits = 3) {
  return { key, title, unit, digits }
}
const units = [
  {
    name: 'Колонна',
    box: [123, 212, 49, 92],
    metrics: [
      metric('feed', 'Расход сырья', 'т/ч', 2),
      metric('pressure', 'Давление верха', 'кПа'),
      metric('temperature', 'Температура верха', '°C'),
    ],
  },
  {
    name: 'Конденсатор',
    box: [233, 143, 72, 54],
    metrics: [
      metric('condQ', 'Тепловая нагрузка', 'кВт', 1),
      metric('condin', 'Температура на входе', '°C'),
      metric('condout', 'Температура на выходе', '°C'),
    ],
  },
  {
    name: 'Ёмкость орошения',
    box: [407, 202, 117, 52],
    metrics: [
      metric('drumLevel', 'Уровень жидкости', 'мм', 1),
      metric('drumP', 'Давление', 'кПа'),
      metric('drumT', 'Температура', '°C'),
    ],
  },
  {
    name: 'Охладитель',
    box: [739, 265, 72, 54],
    metrics: [
      metric('coolQ', 'Тепловая нагрузка', 'кВт', 2),
      metric('coolin', 'Температура на входе', '°C'),
      metric('coolout', 'Температура на выходе', '°C'),
    ],
  },
  {
    name: 'Ребойлер',
    box: [109, 489, 77, 46],
    metrics: [
      metric('heat', 'Тепловая нагрузка', 'МВт'),
      metric('oil', 'Масло на выходе', '°C', 2),
      metric('vapor', 'Продукт на выходе', '°C', 2),
    ],
  },
]
const colors = ['#53deff', '#65ebc5', '#ffc181']
const format = (value: number, digits: number) => value.toFixed(digits).replace('.', ',')
const flow = (i: number) => format(runs[i].feed[0], 2)

// Geometry exported from ORPHYS VisualWidgetCard. Only the viewport changes
// to align different solver grids on the same pair of axes.
function project(k: Signal, index: number, low: number, high: number) {
  const { x, width, top, height, min, max } = paths[index][k]
  const sx = 500 / width,
    sy = (100 * (max - min)) / (height * (high - low))
  return 'matrix(' + [sx, 0, 0, sy, -x * sx, (100 * (high - max)) / (high - low) - top * sy].join(' ') + ')'
}
function nearest(t: number, grid: number[]) {
  return grid.reduce((a, b, i) => (Math.abs(t - b) < Math.abs(t - grid[a]) ? i : a), 0)
}
export function Workflow() {
  const [unit, setUnit] = useState(0)

  const [index, setIndex] = useState(13)
  const [time, setTime] = useState(duration)
  const [playing, play] = useState(false)
  const [zoom, setZoom] = useState(false)
  const start = useRef(0)
  const run = runs[index]
  const point = nearest(time, run.time)
  const sample = run.time[point]
  const reference = runs[nominal]
  const refPoint = nearest(sample, reference.time)
  const metrics = useMemo(
    () =>
      units[unit].metrics.map((m) => {
        const a = paths[index][m.key],
          b = paths[nominal][m.key]
        const lo = Math.min(a.min, b.min),
          hi = Math.max(a.max, b.max)
        const span = Math.max(hi - lo, 4 * 10 ** -m.digits)
        const mid = (lo + hi) / 2
        return { ...m, low: mid - span * 0.6, high: mid + span * 0.6 }
      }),
    [unit, index],
  )
  function choose(n: number) {
    setUnit(n)
    setZoom(true)
  }
  function seek(t: number) {
    play(false)
    setTime(Math.min(duration, Math.max(0, t)))
  }
  function begin(t: number) {
    start.current = performance.now() - (t * 15000) / duration
    setTime(t)
    play(true)
  }
  function select(i: number) {
    setIndex(i)
    if (i === nominal || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      seek(duration)
    else begin(0)
  }
  useEffect(() => {
    if (!playing) return
    let frame = 0
    function advance(now: number) {
      const t = Math.max(0, ((now - start.current) * duration) / 15000)
      setTime(Math.min(duration, t))
      if (t < duration) frame = requestAnimationFrame(advance)
      else play(false)
    }
    frame = requestAnimationFrame(advance)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const [x, y, w, h] = units[unit].box
  const factor = zoom ? 1.52 : 1
  const tx = Math.max(990 * (1 - factor), Math.min(0, 495 - (x + w / 2) * factor))
  const ty = Math.max(600 * (1 - factor), Math.min(0, 300 - (y + h / 2) * factor))
  const instant = format(run.time[point], 1) + ' мин'
  return (
    <section id="workflow" className={`section ${s.lab}`}>
      <div className="shell">
        <Reveal>
          <p className="eyebrow">Рабочий процесс</p>
          <h2 className={shared.title}>Как меняется работа установки</h2>
          <p className={s.intro}>
            Измените начальный расход сырья и выберите аппарат на схеме. Графики показывают первые два часа
            после изменения подачи.
          </p>
        </Reveal>
        <div className={s.tabs} role="group" aria-label="Аппараты блока фракционирования">
          {units.map(({ name }, i) => (
            <button type="button" key={name} aria-pressed={i === unit} onClick={() => choose(i)}>
              {name}
            </button>
          ))}
        </div>
        <div className={s.panel}>
          <div className={s.model}>
            <div className={s.stage}>
              <button type="button" className={s.zoom} onClick={() => setZoom(!zoom)}>
                {zoom ? 'Вся схема' : 'Приблизить'}
              </button>
              <svg
                className={s.scheme}
                role="img"
                aria-label="Подача сырья в колонну блока фракционирования в ORPHYS"
                viewBox="0 0 990 600"
              >
                <g
                  className={s.camera}
                  style={{
                    transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + factor + ')',
                  }}
                >
                  <image href="/images/examples/fractionation-aero-v2.webp" width="990" height="600" />
                  <path d="M64 258.5H130" stroke="#52dbfc" strokeWidth="3" />
                  <path
                    className={s.stream}
                    style={{ animationDuration: 180 / run.feed[point] + 's' }}
                    d="M64 258.5H130"
                    stroke="white"
                    strokeWidth="4"
                    strokeDasharray="9 24"
                  />
                  {units.map(({ name, box: [x, y, width, height] }, i) => (
                    <rect
                      key={name}
                      className={s.target}
                      data-active={unit === i}
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="13"
                      onClick={() => choose(i)}
                    >
                      <title>{name}</title>
                    </rect>
                  ))}
                </g>
              </svg>
            </div>
            <div className={s.controls}>
              <div className={s.row}>
                <label htmlFor="column-flow">Начальный расход сырья <small aria-hidden="true">· 0 мин</small></label>
                <button type="button" disabled={index === nominal} onClick={() => select(nominal)}>
                  Номинал
                </button>
              </div>
              <div className={s.setting}>
                <button
                  type="button"
                  aria-label="Уменьшить расход"
                  disabled={!index}
                  onClick={() => select(index - 1)}
                >
                  −
                </button>
                <output htmlFor="column-flow">
                  {flow(index)} <small>т/ч</small>
                  <span className={s.offset}>
                    {index > nominal ? '+' : ''}
                    {String((index - nominal) * 2.5).replace('.', ',')} %
                  </span>
                </output>
                <button
                  type="button"
                  aria-label="Увеличить расход"
                  disabled={index === runs.length - 1}
                  onClick={() => select(index + 1)}
                >
                  +
                </button>
              </div>
              <input
                id="column-flow"
                type="range"
                min={0}
                max={runs.length - 1}
                value={index}
                aria-valuetext={flow(index) + ' т/ч'}
                onChange={(e) => select(e.target.valueAsNumber)}
                style={
                  {
                    '--progress': (100 * index) / (runs.length - 1) + '%',
                  } as CSSProperties
                }
              />
              <div className={s.scale} aria-hidden="true">
                <span>{flow(0)}</span>
                <span>{flow(nominal)}</span>
                <span>{flow(runs.length - 1)}</span>
              </div>
            </div>
          </div>
          <div className={s.charts}>
            <h3 className={s.unit} aria-live="polite">
              {units[unit].name}
            </h3>
            <div className={s.legend}>
              <span>Расчёт</span>
              <span>Номинал</span>
              <b>На графиках · {instant}</b>
            </div>
            <p className="ox-event">0 мин · Подача сырья {flow(index)} т/ч. Пунктир показывает номинальный режим.</p>
            {metrics.map(({ key, title, unit, digits, low, high }, i) => {
              const color = colors[i]
              const value = format(run[key][point], digits) + ' ' + unit
              const diff = run[key][point] - reference[key][refPoint]
              const delta =
                Math.abs(diff) < 0.5 * 10 ** -digits
                  ? '0'
                  : (diff > 0 ? '+' : '−') + format(Math.abs(diff), digits)
              return (
                <div key={key} className={s.chart} style={{ '--ink': color } as CSSProperties}>
                  <div className={s.row}>
                    <span>{title}</span>
                    <span className={s.reading}>
                      <strong>{value}</strong>
                      <small title="Разница с номиналом">
                        Δ {delta} {unit}
                      </small>
                    </span>
                  </div>
                  <div className={s.graph}>
                    <div className={s.axis}>
                      <span>{format(high, digits)}</span>
                      <span>{format(low, digits)}</span>
                    </div>
                    <div
                      className={s.canvas}
                      onPointerMove={(e) => {
                        if (playing || e.pointerType !== 'mouse') return
                        const box = e.currentTarget.getBoundingClientRect()
                        setTime(
                          Math.min(duration, Math.max(0, (duration * (e.clientX - box.left)) / box.width)),
                        )
                      }}
                      onClick={(e) => {
                        const box = e.currentTarget.getBoundingClientRect()
                        seek((duration * (e.clientX - box.left)) / box.width)
                      }}
                    >
                      <svg
                        role="img"
                        aria-label={title + ', ' + instant + ', ' + value}
                        viewBox="0 0 500 100"
                        preserveAspectRatio="none"
                        fill="none"
                      >
                        <path
                          d={paths[nominal][key].path}
                          transform={project(key, nominal, low, high)}
                          stroke="#98b1c6"
                          strokeDasharray="5 5"
                          strokeWidth="1.5"
                        />
                        <g
                          style={{
                            clipPath: playing
                              ? 'inset(0 ' + (100 - (100 * sample) / duration) + '% 0 0)'
                              : 'none',
                          }}
                        >
                          <path
                            d={paths[index][key].path}
                            transform={project(key, index, low, high)}
                            stroke={color}
                            strokeWidth="2.4"
                          />
                        </g>
                      </svg>
                      <div
                        className={s.cursor}
                        style={{
                          left: (run.time[point] * 100) / duration + '%',
                        }}
                      >
                        <i
                          style={{
                            top: (100 * (high - run[key][point])) / (high - low) + '%',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
            <div className={s.timeline}>
              <button
                type="button"
                className={s.play}
                aria-label={
                  playing ? 'Пауза' : time >= duration ? 'Воспроизвести расчёт' : 'Продолжить расчёт'
                }
                onClick={() => (playing ? play(false) : begin(time >= duration ? 0 : time))}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path fill="currentColor" d={playing ? 'M3 2h4v12H3zM10 2h4v12h-4z' : 'M3 1L15 8L3 15Z'} />
                </svg>
              </button>
              <input
                type="range"
                aria-label="Время на графиках, мин"
                aria-valuetext={instant}
                min="0"
                max={duration}
                step="0.5"
                value={time}
                onChange={(e) => seek(e.target.valueAsNumber)}
              />
              <div className={s.scale} aria-hidden="true">
                {[0, 30, 60, 90, 120].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className={s.note}>
          Графики экспортированы из ORPHYS. Рассчитано 17 режимов с шагом 2,5 % от номинала. Сопротивление
          линии подачи в демонстрационной модели увеличено в 10 раз относительно исходной схемы.
          Воспроизведение занимает 15 секунд.
        </p>
      </div>
    </section>
  )
}
