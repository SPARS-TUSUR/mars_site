import Image from 'next/image'

import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SignalGrid } from '@/components/ui/SignalGrid'

export function Hero() {
  return (
    <section className="hero">
      <SignalGrid />
      <div className="hero__glow" aria-hidden="true" />
      <div className="shell hero__layout">
        <div className="hero__copy">
          <Reveal>
            <p className="eyebrow">Инженерная среда нового поколения</p>
            <h1>От идеи до испытаний — в единой среде моделирования</h1>
            <p className="hero__lead">
              СМ МАРС помогает собирать сложные модели, исследовать переходные процессы
              и проверять системы управления в реальном времени.
            </p>
            <div className="hero__actions">
              <Button href="/download">Скачать МАРС</Button>
              <Button href="#capabilities" variant="outline">Изучить возможности</Button>
            </div>
          </Reveal>

          <Reveal delay={0.14} className="hero__facts">
            <div><strong>3</strong><span>уровня представления модели</span></div>
            <div><strong>DC · AC</strong><span>и переходные процессы</span></div>
            <div><strong>HIL</strong><span>испытания в реальном времени</span></div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="hero__visual">
          <div className="app-window app-window--hero">
            <div className="app-window__bar">
              <span /><span /><span />
              <p>СМ МАРС · Модель системы</p>
              <b>LIVE</b>
            </div>
            <Image
              src="/images/mars-schematic.webp"
              alt="Интерфейс СМ МАРС со схемой моделируемой системы"
              width={1500}
              height={806}
              priority
            />
            <div className="hero__scope" aria-hidden="true">
              <span>ВЫХОДНОЙ СИГНАЛ</span>
              <svg viewBox="0 0 240 52"><path d="M0 29 C14 5 25 48 40 27 S68 10 81 28 S108 45 123 25 S151 5 165 28 S193 48 207 25 S228 9 240 29" /></svg>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
