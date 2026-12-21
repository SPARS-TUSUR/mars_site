import { ProjectContact } from './ProjectContact'
import { Button } from '@/components/ui/Button'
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
              Испытайте систему <em>до запуска</em>
            </h1>
            <p className="hero__lead">
              В ORPHYS можно собрать модель установки, проверить алгоритмы управления и увидеть, как система
              поведёт себя под нагрузкой.
            </p>
            <div className="hero__actions">
              <ProjectContact />
              <Button href="/download/" variant="outline">
                Скачать ORPHYS
              </Button>
            </div>
            <a className={styles.examples} href="/examples">
              Посмотреть примеры <span aria-hidden="true">→</span>
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="hero__visual">
          <HeroWindow />
        </Reveal>
      </div>
      <Reveal className={styles.benchmark}>
        <div>
          <p className="eyebrow">Точность расчёта</p>
          <h2 id="benchmark-title">
            Сравнение с <span>Aspen HYSYS V14</span>
          </h2>
          <p>Для установки подготовки нефти и газа сравнили три показателя в номинальном режиме.</p>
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
              <td>+0,0054 %</td>
            </tr>
            <tr>
              <th scope="row">Тепловая нагрузка теплообменника, кВт</th>
              <td>1 437,081</td>
              <td>1 435,987</td>
              <td>−0,0761 %</td>
            </tr>
            <tr>
              <th scope="row">Давление на выходе УКПГ, МПа</th>
              <td>0,99825</td>
              <td>0,99851</td>
              <td>+0,0260 %</td>
            </tr>
          </tbody>
        </table>
      </Reveal>
    </section>
  )
}
