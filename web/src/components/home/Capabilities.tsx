import { Reveal } from '@/components/ui/Reveal'
import { CapabilityVisual } from './CapabilityVisual'
import styles from './Capabilities.module.css'

const items = [
  [
    'scheme',
    'Визуальное моделирование',
    'Собирайте электрические, структурные и логические схемы из готовых блоков.',
  ],
  [
    'levels',
    'Многоуровневые модели',
    'Переходите от общей схемы к устройству каждого узла, сохраняя связи между ними.',
  ],
  [
    'chart',
    'Анализ переходных процессов',
    'Сравнивайте отклики системы, исследуйте статику и частотные характеристики.',
  ],
  [
    'realtime',
    'Работа в реальном времени',
    'Проверяйте алгоритмы с реальным оборудованием в контуре Hardware-in-the-Loop.',
  ],
] as const

export function Capabilities({ heading = 'h2' }: { heading?: 'h1' | 'h2' } = {}) {
  const Heading = heading
  const Title = heading === 'h1' ? 'h2' : 'h3'
  return (
    <section className="section" id="capabilities">
      <div className="shell">
        <Reveal className={styles.intro}>
          <div>
            <p className="eyebrow">Возможности</p>
            <Heading className={styles.title}>Моделирование и испытания</Heading>
          </div>
          <p className={styles.summary}>
            Соберите модель в ORPHYS и проверьте, как система реагирует на изменение нагрузки.
          </p>
        </Reveal>
        <div className={styles.grid}>
          {items.map(([kind, title, copy], index) => (
            <Reveal className={styles.card} delay={index * 0.07} key={kind}>
              <CapabilityVisual kind={kind} />
              <Title className={styles.label}>{title}</Title>
              <p>{copy}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
