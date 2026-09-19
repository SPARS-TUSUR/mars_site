import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { SignalGrid } from '@/components/ui/SignalGrid'
import { HeroWindow } from './HeroWindow'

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
          <HeroWindow />
        </Reveal>
      </div>
    </section>
  )
}

