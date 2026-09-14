import { Reveal } from '@/components/ui/Reveal'

const items = [
  ['01', 'Визуальное моделирование', 'Собирайте структурные, электрические и логические схемы из готовых блоков.'],
  ['02', 'Многоуровневая архитектура', 'Переходите от общей структуры системы к деталям отдельных узлов без потери связей.'],
  ['03', 'Анализ процессов', 'Исследуйте статику, частотные характеристики и динамику прямо в рабочем проекте.'],
  ['04', 'Исполнение в реальном времени', 'Подключайте оборудование и проверяйте алгоритмы в контуре Hardware-in-the-Loop.'],
]

export function Capabilities() {
  return (
    <section className="section" id="capabilities">
      <div className="shell">
        <Reveal className="section-heading">
          <p className="eyebrow">Возможности</p>
          <h2>Инструменты для полного цикла инженерного исследования</h2>
          <p>От первого эскиза до проверки поведения системы под нагрузкой.</p>
        </Reveal>
        <div className="capability-grid">
          {items.map(([number, title, copy], index) => (
            <Reveal className="capability-card" delay={index * .07} key={title}>
              <span>{number}</span><div className="capability-card__icon" aria-hidden="true" />
              <h3>{title}</h3><p>{copy}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
