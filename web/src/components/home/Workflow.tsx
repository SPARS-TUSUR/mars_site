import { Reveal } from '@/components/ui/Reveal'

const steps = [
  ['Соберите', 'Добавьте компоненты и соедините их в понятную инженерную схему.'],
  ['Настройте', 'Задайте параметры модели и сценарии эксперимента.'],
  ['Исследуйте', 'Запустите расчёт, сравните сигналы и уточните решение.'],
]

export function Workflow() {
  return (
    <section className="section section--panel">
      <div className="shell workflow">
        <Reveal className="section-heading section-heading--compact">
          <p className="eyebrow">Рабочий процесс</p><h2>Меньше рутины. Больше инженерной работы.</h2>
        </Reveal>
        <div className="workflow__steps">
          {steps.map(([title, copy], index) => (
            <Reveal className="workflow__step" delay={index * .1} key={title}>
              <span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
