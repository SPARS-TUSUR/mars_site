'use client'
import { useState } from 'react'
import { ProjectContact } from './ProjectContact'
import { Reveal } from '@/components/ui/Reveal'
import { SignalGrid } from '@/components/ui/SignalGrid'
import styles from './HeroWindow.module.css'
import { HeroWindow } from './HeroWindow'

export function Hero() {
  return (
    <section className={`hero ${styles.hero}`}>
      <SignalGrid />
      <div className="hero__glow" aria-hidden="true" />
      <div className="shell hero__layout">
        <div className="hero__copy">
          <Reveal>
            <p className={`eyebrow ${styles.kicker}`}>Инженерное моделирование</p>
            <h1>
              Проверьте установку <em>до запуска</em>
            </h1>
            <p className="hero__lead">
              В ORPHYS можно собрать модель установки, проверить автоматику при изменении нагрузки и обучить операторов на тренажёре.
            </p>
            <div className="hero__actions">
              <ProjectContact />
              <a className={styles.examples} href="#tasks">
                Выбрать задачу <span aria-hidden="true">→</span>
              </a>
            </div>
            <a className={styles.proof} href="/verification/">
              Сверка с Aspen HYSYS <strong>↗</strong>
              <small>Восемь показателей одной рабочей точки</small>
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="hero__visual">
          <HeroWindow />
        </Reveal>
      </div>
    </section>
  )
}

export function Benchmark() {
  const [absolute, setAbsolute] = useState(false)
  return (
    <section className="ox-comparison">
      <Reveal className={styles.benchmark}>
        <div>
          <p className="eyebrow">Точность расчёта</p>
          <h2 id="benchmark-title">
            Сравнение с <span>Aspen HYSYS V14</span>
          </h2>
          <p>
            В номинальном режиме установки подготовки нефти и газа отклонение по трём показателям не превышает
            0,08 %.
          </p>
          <div className={styles.switcher} role="group" aria-label="Единицы отклонения">
            <button type="button" aria-pressed={!absolute} onClick={() => setAbsolute(false)}>
              В процентах
            </button>
            <button type="button" aria-pressed={absolute} onClick={() => setAbsolute(true)}>
              В единицах величины
            </button>
          </div>
          <details className={styles.method}>
            <summary>Как сравнивали результаты</summary>
            <p>
              Из значения ORPHYS вычли значение HYSYS. Для расчёта процентов разность разделили на значение
              HYSYS и умножили на 100. На шкале ноль в центре, границы соответствуют ±0,08 %.
            </p>
            <p>
              Сравнение относится к одной рабочей точке установки подготовки нефти и газа. Динамика блока
              фракционирования показана отдельно.
            </p>
          </details>
          <a className="ox-more" href="/verification/">Все восемь показателей и методика →</a>
        </div>
        <table aria-label="Отклонения от Aspen HYSYS для установки подготовки нефти и газа">
          <thead>
            <tr>
              <th scope="col">Показатель</th>
              <th scope="col">HYSYS</th>
              <th scope="col">ORPHYS</th>
              <th scope="col">Разница</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Мощность насоса, кВт</th>
              <td>259,900</td>
              <td>259,914</td>
              <td>
                {absolute ? '+0,014 кВт' : '+0,0054 %'}
                <span aria-hidden="true" className={styles.deviation}>
                  <i style={{ left: '50%', width: '3.375%' }} />
                </span>
              </td>
            </tr>
            <tr>
              <th scope="row">Тепловая нагрузка теплообменника, кВт</th>
              <td>1 437,081</td>
              <td>1 435,987</td>
              <td>
                {absolute ? '−1,094 кВт' : '−0,0761 %'}
                <span aria-hidden="true" className={styles.deviation}>
                  <i style={{ left: '2.4375%', width: '47.5625%' }} />
                </span>
              </td>
            </tr>
            <tr>
              <th scope="row">Давление на выходе УКПГ, МПа</th>
              <td>0,99825</td>
              <td>0,99851</td>
              <td>
                {absolute ? '+0,00026 МПа' : '+0,0260 %'}
                <span aria-hidden="true" className={styles.deviation}>
                  <i style={{ left: '50%', width: '16.25%' }} />
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </Reveal>
    </section>
  )
}
