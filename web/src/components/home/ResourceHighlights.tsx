import { ProjectContact } from './ProjectContact'
import Link from 'next/link'
import { Reveal } from '@/components/ui/Reveal'

const resources = [
  ['Справка', 'Руководства по установке, компонентам и работе с моделями.', '/help'],
  ['Примеры', 'Готовые проекты, которые можно открыть и исследовать.', '/examples'],
  ['Видео', 'Короткие демонстрации основных приёмов работы.', '/materials?category=Видео'],
]

export function ResourceHighlights() {
  return (
    <section className="section resources">
      <div className="shell">
        <Reveal className="section-heading"><p className="eyebrow">База знаний</p><h2>Быстрый старт и материалы для работы</h2></Reveal>
        <div className="resource-grid">
          {resources.map(([title, copy, href], index) => (
            <Reveal delay={index * .08} key={title}><Link href={href} className="resource-card"><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p><b>Перейти →</b></Link></Reveal>
          ))}
        </div>
        <section id="mars-custom-solution" aria-labelledby="project-title">
          <Reveal className="home-cta">
            <div>
              <p className="eyebrow">Сотрудничество</p>
              <h2 id="project-title">Что вы хотите проверить на модели?</h2>
              <p>Расскажите об установке и задаче. Вместе определим, какие данные нужны для расчёта и как проверить результат.</p>
            </div>
            <ProjectContact />
          </Reveal>
        </section>
      </div>
    </section>
  )
}
