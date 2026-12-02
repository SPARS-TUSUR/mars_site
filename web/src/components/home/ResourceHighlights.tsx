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
        <Reveal className="home-cta">
          <div><p className="eyebrow">Начните сейчас</p><h2>Соберите первую модель в ORPHYS</h2></div>
          <Link className="button button--primary" href="/download/">Получить дистрибутив <span aria-hidden="true">↗</span></Link>
        </Reveal>
      </div>
    </section>
  )
}
