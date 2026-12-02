import { Reveal } from '@/components/ui/Reveal'

function AudienceVisual({ kind }: { kind: 'research' | 'education' | 'professional' }) {
  if (kind === 'research') return <svg aria-hidden="true" viewBox="0 0 160 54"><path d="M3 31c10-24 20 20 31-2s21-4 30 5 20-29 31-7 19 15 28-2 17-8 34 5"/><circle cx="95" cy="27" r="4"/></svg>
  if (kind === 'education') return <svg aria-hidden="true" viewBox="0 0 160 54"><path d="m18 18 62-14 62 14-62 14-62-14Z"/><path d="M42 25v13c19 13 57 13 76 0V25M142 18v23"/></svg>
  return <svg aria-hidden="true" viewBox="0 0 160 54"><path d="M5 45h150M17 40l27-16 24 8 31-25 22 17 24-9"/><circle cx="44" cy="24" r="3"/><circle cx="99" cy="7" r="3"/><circle cx="145" cy="15" r="3"/></svg>
}

export function UseCases() {
  return (
    <section className="section">
      <div className="shell">
        <Reveal className="section-heading"><p className="eyebrow">Для кого</p><h2>Одна среда — разные инженерные задачи</h2></Reveal>
        <div className="use-cases">
          <Reveal className="use-case"><div className="use-case__top"><span>R&amp;D</span><AudienceVisual kind="research" /></div><h3>Инженерные команды</h3><p>Виртуальные прототипы, проверка алгоритмов управления и совместная проработка архитектуры.</p></Reveal>
          <Reveal className="use-case" delay={.08}><div className="use-case__top"><span>EDU</span><AudienceVisual kind="education" /></div><h3>Университеты</h3><p>Наглядные лабораторные работы и исследовательские проекты для технических дисциплин.</p></Reveal>
          <Reveal className="use-case" delay={.16}><div className="use-case__top"><span>PRO</span><AudienceVisual kind="professional" /></div><h3>Независимые специалисты</h3><p>Быстрая проверка гипотез и воспроизводимые вычислительные эксперименты.</p></Reveal>
        </div>
      </div>
    </section>
  )
}
