import { Reveal } from '@/components/ui/Reveal'

export function UseCases() {
  return (
    <section className="section">
      <div className="shell">
        <Reveal className="section-heading"><p className="eyebrow">Для кого</p><h2>Одна среда — разные инженерные задачи</h2></Reveal>
        <div className="use-cases">
          <Reveal className="use-case"><span>R&amp;D</span><h3>Инженерные команды</h3><p>Виртуальные прототипы, проверка алгоритмов управления и совместная проработка архитектуры.</p></Reveal>
          <Reveal className="use-case" delay={.08}><span>EDU</span><h3>Университеты</h3><p>Наглядные лабораторные работы и исследовательские проекты для технических дисциплин.</p></Reveal>
          <Reveal className="use-case" delay={.16}><span>PRO</span><h3>Независимые специалисты</h3><p>Быстрая проверка гипотез и воспроизводимые вычислительные эксперименты.</p></Reveal>
        </div>
      </div>
    </section>
  )
}
