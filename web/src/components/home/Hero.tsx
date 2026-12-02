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
            <p className="eyebrow">ORPHYS / Инженерное моделирование</p>
            <h1>Проверьте логику управления до пусконаладки</h1>
            <p className="hero__lead">
              Соберите модель установки, подключите алгоритм управления и посмотрите, как меняются
              расход, температура или уровень. Начните с готового примера или предложите свой узел для пилота.
            </p>
            <div className="hero__actions">
              <Button href="/materials/projectile-motion">Разобрать пример охлаждения</Button>
              <Button href="/contacts/" variant="outline">Обсудить пилот</Button>
              <Button href="/download/" variant="ghost">Получить ORPHYS для Windows</Button>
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

