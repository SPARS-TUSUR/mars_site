import { Reveal } from '@/components/ui/Reveal'

const items = [
  ['01', 'scheme', 'Визуальное моделирование', 'Собирайте структурные, электрические и логические схемы из готовых блоков.'],
  ['02', 'levels', 'Многоуровневая архитектура', 'Переходите от общей структуры системы к деталям отдельных узлов без потери связей.'],
  ['03', 'chart', 'Анализ процессов', 'Исследуйте статику, частотные характеристики и динамику прямо в рабочем проекте.'],
  ['04', 'realtime', 'Исполнение в реальном времени', 'Подключайте оборудование и проверяйте алгоритмы в контуре Hardware-in-the-Loop.'],
]

function CapabilityVisual({ kind }: { kind: string }) {
  if (kind === 'scheme') return <svg viewBox="0 0 180 82"><rect x="8" y="27" width="42" height="28" rx="5"/><rect x="69" y="11" width="42" height="28" rx="5"/><rect x="130" y="43" width="42" height="28" rx="5"/><path d="M50 41h9c7 0 10-16 10-16M111 25h8c7 0 11 32 11 32"/><circle cx="59" cy="41" r="3"/><circle cx="119" cy="25" r="3"/></svg>
  if (kind === 'levels') return <svg viewBox="0 0 180 82"><path d="m90 8 68 20-68 20-68-20 68-20Z"/><path d="m22 41 68 20 68-20M22 56l68 20 68-20"/><circle cx="90" cy="28" r="4"/></svg>
  if (kind === 'chart') return <svg viewBox="0 0 180 82"><path d="M9 69h163M16 62c15 0 17-35 32-35s18 28 34 28 18-43 35-43 20 35 32 35 13-18 23-18"/><path d="M16 15v54M52 15v54M88 15v54M124 15v54M160 15v54" className="visual-grid"/></svg>
  return <svg viewBox="0 0 180 82"><circle cx="90" cy="41" r="29"/><path d="M90 20v21l14 9M24 41h25M131 41h25"/><path d="m38 32 11 9-11 9M142 32l-11 9 11 9"/><circle cx="90" cy="41" r="4"/></svg>
}

export function Capabilities({ heading = 'h2' }: { heading?: 'h1' | 'h2' } = {}) {
  const Heading = heading
  return (
    <section className="section" id="capabilities">
      <div className="shell">
        <Reveal className="section-heading">
          <p className="eyebrow">Возможности</p>
          <Heading>Инструменты для полного цикла инженерного исследования</Heading>
          <p>От первого эскиза до проверки поведения системы под нагрузкой.</p>
        </Reveal>
        <div className="capability-grid">
          {items.map(([number, kind, title, copy], index) => (
            <Reveal className="capability-card" delay={index * .07} key={title}>
              <span>{number}</span><div className="capability-card__visual" aria-hidden="true"><CapabilityVisual kind={kind} /></div>
              <h3>{title}</h3><p>{copy}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
