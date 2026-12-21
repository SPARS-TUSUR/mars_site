'use client'

import demos from './outcomes.json'
import Link from 'next/link'
import { useRef, useState, useEffect, type CSSProperties } from 'react'
import { fractionationScheme } from './Fractionation'
import { ProjectContact } from './ProjectContact'
import s from './Showcase.module.css'

const resources = [
  ['Руководство пользователя', 'Установка, настройка и первый запуск', '/help/'],
  ['Готовые модели', 'Откройте пример в редакторе и измените параметры', '/examples'],
]

const lessons = [
  {
    id: 'avo',
    goal: 'Переход на новую уставку',
    chapters: [0, 5.5, 9.5, 16.5, 21.5],
    cues: [
      {
        at: 0,
        label: 'Схема',
        text: 'В насос поступает продукт при 60 °C. Дальше поток идёт в воздушный охладитель.',
      },
      {
        at: 3,
        label: 'Обратная связь',
        text: 'Датчик передаёт температуру на выходе ПИД-регулятору.',
      },
      {
        at: 5.5,
        label: 'Уставка',
        text: 'Меняем задание с 45 на 40 °C. Коэффициенты ПИД оставляем прежними.',
      },
      {
        at: 9.5,
        label: 'Запуск',
        text: 'Запускаем расчёт в режиме Live. Время модели видно рядом с кнопкой запуска.',
      },
      {
        at: 11.5,
        label: 'Охлаждение',
        text: 'Температура снижается. Регулятор уменьшает команду вентилятору.',
      },
      {
        at: 16.5,
        label: 'Ниже уставки',
        text: 'Температура опускается примерно до 39 °C, затем начинает расти.',
      },
      {
        at: 21.5,
        label: 'Новый режим',
        text: 'Температура возвращается к 40 °C. Команда вентилятора стабилизируется около 0,29.',
      },
    ],
    title: 'ПИД-регулятор АВО',
    duration: '0:29',
    detail: 'Снижаем уставку с 45 до 40 °C и следим за температурой и командой вентилятора в режиме Live.',
  },
  {
    id: 'damping',
    goal: 'Как сопротивление влияет на пик напряжения',
    chapters: [0, 3, 6, 16, 22],
    cues: [
      {
        at: 0,
        label: 'Цепь',
        text: 'Источник даёт 10 В. Вольтметр измеряет напряжение на конденсаторе.',
      },
      {
        at: 3,
        label: 'Ключ SW1',
        text: 'Открываем свойства SW1. Ключ замкнётся через 0,002 с после запуска.',
      },
      {
        at: 6,
        label: 'Первый запуск',
        text: 'Рассчитываем первые 32 мс при сопротивлении 20 Ом.',
      },
      {
        at: 8,
        label: 'Повтор',
        text: 'Замедляем показ рассчитанных точек, чтобы рассмотреть колебания.',
      },
      {
        at: 10,
        label: 'Пик при 20 Ом',
        text: 'Напряжение достигает примерно 17 В и несколько раз пересекает отметку 10 В.',
      },
      {
        at: 16,
        label: 'Резистор R1',
        text: 'Меняем сопротивление с 20 на 100 Ом. Остальные параметры сохраняем.',
      },
      {
        at: 20,
        label: 'Второй запуск',
        text: 'Повторяем расчёт на том же интервале в 32 мс.',
      },
      {
        at: 22,
        label: 'Пик при 100 Ом',
        text: 'В замедленном повторе пик около 12 В. Напряжение быстрее возвращается к 10 В.',
      },
    ],
    title: 'Затухание в RLC-цепи',
    duration: '0:28',
    detail: 'Меняем сопротивление с 20 до 100 Ом и сравниваем пики напряжения в замедленном повторе.',
  },
  {
    id: 'fraction',
    goal: 'Два часа работы колонны',
    chapters: [0, 3.5, 12, 16, 21],
    cues: [
      {
        at: 0,
        label: 'Схема',
        text: 'Наблюдаем за давлением вверху колонны и уровнем жидкости в ёмкости орошения.',
      },
      {
        at: 3.5,
        label: '7 200 с',
        text: 'За один расчёт проследим за двумя часами работы установки.',
      },
      {
        at: 6,
        label: 'Расчёт',
        text: 'Давление близко к 1,6 МПа. Уровень в ёмкости начинает расти с 1,90 м.',
      },
      {
        at: 12,
        label: 'Масштаб',
        text: 'Увеличиваем масштаб по вертикали. Диапазон времени остаётся прежним.',
      },
      {
        at: 16,
        label: 'Повтор',
        text: 'Давление вверху колонны растёт примерно на 1 кПа и выходит на плато.',
      },
      {
        at: 21,
        label: 'Через два часа',
        text: 'Уровень поднялся с 1,900 до 1,919 м. Разница составляет 19 мм.',
      },
    ],
    title: 'Блок фракционирования',
    duration: '0:25',
    detail: 'Сравниваем, как меняются давление в колонне и уровень в ёмкости орошения за два часа.',
  },
  {
    id: 'air',
    goal: 'Как проверить реакцию на закрытие жалюзи',
    chapters: [0, 3, 13, 18, 25],
    title: 'Жалюзи и температура',
    duration: '0:30',
    detail: 'Меняем угол открытия жалюзи АВО во время расчёта и наблюдаем реакцию ПИД-регулятора.',
    cues: [
      { at: 0, label: 'Схема', text: 'Продукт поступает в аппарат воздушного охлаждения.' },
      { at: 3, label: 'Запуск', text: 'На визуальном слое запускаем расчёт с заданием 40 °C.' },
      { at: 13, label: 'Жалюзи', text: 'Сокращаем подачу воздуха. Уставка регулятора остаётся прежней.' },
      { at: 18, label: 'Отклик', text: 'Сравниваем изменение температуры и команду вентилятора.' },
      { at: 25, label: 'Стабилизация', text: 'Жалюзи остаются открыты на 20°. Температура возвращается к заданным 40 °C.' },
    ],
  },
]

export function ResourceHighlights() {
  const video = useRef<HTMLVideoElement>(null)
  const [selected, select] = useState(0)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)
  const frame = useRef<HTMLElement>(null)
  const [paused, setPaused] = useState(true)
  const [expanded, expand] = useState(false)
  const lesson = lessons[selected]
  const outcome = demos.find(item => item.id === lesson.id) ?? {
    metric: '≈ 46,5 °C',
    result: 'После поворота жалюзи с 90 до 20° температура поднимается на 6,5 °C выше уставки. Регулятор увеличивает обороты вентилятора, и продукт снова охлаждается до 40 °C.',
  }
  const length = Number(lesson.duration.split(':')[1])
  useEffect(() => {
    if (!expanded) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', close)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', close)
    }
  }, [expanded])
  function switchLesson(i: number) {
    if (i === selected) return
    if (location.hash.startsWith('#lesson-')) {
      history.replaceState(history.state, '', '#video-lessons')
    }
    video.current?.pause()
    setStarted(false)
    setPaused(true)
    setFailed(false)
    setTime(0)
    select(i)
  }
  useEffect(() => {
    function followLesson() {
      const i = lessons.findIndex(item => location.hash === '#lesson-' + item.id)
      if (i < 0) return
      select(i)
      setTime(0)
      setStarted(false)
      setFailed(false)
      setPaused(true)
      video.current?.pause()
      if (video.current) video.current.currentTime = 0
      document.getElementById('video-lessons')?.scrollIntoView()
    }
    followLesson()
    window.addEventListener('hashchange', followLesson)
    return () => window.removeEventListener('hashchange', followLesson)
  }, [])
  function jump(at: number) {
    const current = video.current
    if (!current) return
    current.currentTime = at
    setTime(at)
    if (current.paused) toggle()
  }
  function toggle() {
    const current = video.current
    if (!current) return
    if (!current.paused) {
      current.pause()
      return
    }
    if (current.ended) current.currentTime = 0
    setStarted(true)
    setFailed(false)
    current.play().catch(() => {
      if (video.current === current) {
        setStarted(false)
        setFailed(true)
      }
    })
  }
  async function enlarge() {
    if (expanded) {
      expand(false)
      return
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    try {
      await frame.current!.requestFullscreen()
    } catch {
      expand(true)
    }
  }

  const chapters = lesson.cues.filter(item => lesson.chapters.includes(item.at))
  const chapter = chapters.reduce((prev, item) => item.at <= time ? item : prev)
  const cue = lesson.cues.reduce((prev, item) => (item.at <= time ? item : prev))
  return (
    <>
      <section id="video-lessons" className={`section ${s.learning}`} aria-labelledby="lessons-title">
        <div className="shell">
          <p className="eyebrow">Демонстрации</p>
          <h2 className={s.title} id="lessons-title">
            ORPHYS в работе
          </h2>
          <div className={s.split}>
            <div className={s.list} role="group" aria-label="Выберите видео">
              {lessons.map(({ id, title, duration }, i) => (
                <button
                  type="button"
                  key={id}
                  aria-label={`Видео ${i + 1}. ${title}, ${duration}`}
                  aria-pressed={i === selected}
                  aria-controls="lesson-player"
                  onClick={() => switchLesson(i)}
                >
                  <img className={s.thumb} src={id === 'air' ? '/gas/air.webp' : '/images/home/' + id + '.webp'} alt="" />
                  <strong>{title}</strong>
                  <time>{duration}</time>
                </button>
              ))}
            </div>
            <div className={s.lessonBody}>
            <figure ref={frame} className={expanded ? s.expanded : undefined}>
              <div className={s.player}>
                <video
                  key={lesson.id}
                  id="lesson-player"
                  ref={video}
                  aria-label={lesson.title}
                  onPlay={() => setPaused(false)}
                  onPause={() => setPaused(true)}
                  onClick={toggle}
                  onDoubleClick={enlarge}
                  onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
                  onSeeked={(event) => setTime(event.currentTarget.currentTime)}
                  onEnded={() => {
                    setStarted(false)
                    setPaused(true)
                  }}
                  playsInline
                  preload="metadata"
                  poster={`${lesson.id === 'air' ? '/gas' : '/images/home'}/${lesson.id}.webp`}
                  src={`${lesson.id === 'air' ? '/gas' : '/images/home'}/${lesson.id}.mp4`}
                />
                {!started && (
                  <button type="button" aria-label={`Смотреть видео «${lesson.title}»`} onClick={toggle}>
                    <span className={s.coverTitle}>{lesson.goal}</span>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6 3 21 12 6 21Z" />
                    </svg>
                  </button>
                )}
              </div>
              <div className={s.transport}>
                <button
                  type="button"
                  aria-label={paused ? 'Воспроизвести видео' : 'Приостановить видео'}
                  onClick={toggle}
                >
                  <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d={paused ? 'M5 2L18 10L5 18Z' : 'M4 3H8V17H4ZM12 3H16V17H12Z'}
                    />
                  </svg>
                </button>
                <time>0:{String(Math.floor(time)).padStart(2, '0')}</time>
                <input
                  type="range"
                  min="0"
                  max={length}
                  step="0.05"
                  value={time}
                  aria-label="Позиция в видео"
                  style={{ '--played': (100 * time) / length + '%' } as CSSProperties}
                  onChange={(event) => {
                    const current = video.current
                    if (!current) return
                    const next = event.currentTarget.valueAsNumber
                    current.currentTime = next
                    setTime(next)
                    setStarted(true)
                    setFailed(false)
                  }}
                />
                <time>{lesson.duration}</time>
                <button type="button" aria-label="Полноэкранный режим" onClick={enlarge}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M2 8V2H8M12 2H18V8M18 12V18H12M8 18H2V12" />
                  </svg>
                </button>
              </div>
              <figcaption aria-live="polite">
                {failed ? (
                  'Не удалось воспроизвести видео. Попробуйте ещё раз.'
                ) : started ? (
                  <span className={s.lessonCue}>
                    <b>{cue.label}</b> {cue.text}
                  </span>
                ) : (
                  lesson.detail
                )}
              </figcaption>
            </figure>
            <div className={s.chapters} role="group" aria-label="Главы видео">
              {chapters.map(part => (
                <button key={part.at} onClick={() => jump(part.at)} type="button" aria-current={part === chapter ? 'step' : undefined}>
                  <time>0:{String(Math.floor(part.at)).padStart(2,'0')}</time>{part.label}
                </button>
              ))}
            </div>
            </div>
          </div>
          <div className={s.outcome} aria-live="polite">
            <strong>{outcome.metric}</strong>
            <p>{outcome.result}</p>
            {lesson.id === 'fraction'
              ? <a href="#workflow">Изменить расход ↑</a>
              : <a href={lesson.id === 'air' ? '/gas/air.mars-lab.json' : '/images/home/' + lesson.id + '.mars-lab.json'}
                  download={lesson.id + '.mars-lab.json'}>Скачать модель ↓</a>}
          </div>
          <nav aria-label="Материалы для работы">
            {resources.map(([name, detail, href]) => (
              <Link key={href} href={href}>
                <strong>{name}</strong>
                <span>{detail}</span>
                <b aria-hidden="true">↗</b>
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section id="mars-custom-solution" aria-labelledby="project-title" className={s.invite}>
        <svg className={s.flow} viewBox="345 132 645 270" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
          <image href={fractionationScheme} width="990" height="600" />
          <path d="M400 166.5H438V207 M484 249V291H498 M548 291H586 M652 291H744 M808 291H840 M870 291H926" />
        </svg>
        <div className="shell">
          <p className="eyebrow">Сотрудничество</p>
          <h2 id="project-title" className={s.title}>
            Обсудим вашу инженерную задачу?
          </h2>
          <p>
            Расскажите, что вы разрабатываете. Вместе определим, какие процессы стоит смоделировать и как
            проверить результат.
          </p>
          <ProjectContact />
        </div>
      </section>
    </>
  )
}
