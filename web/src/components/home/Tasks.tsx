'use client'

import { useEffect, useState } from 'react'
import { Workflow } from './Workflow'
import s from './Tasks.module.css'

const tasks = [
  ['Рассчитать режим установки', 'Как изменятся давление и температура верха колонны при увеличении подачи сырья на 20 %?', 'Передвиньте ползунок расхода и сравните кривые с номинальным режимом.', '', 'Изменить расход', '#column-flow'],
  ['Проверить автоматику', 'Вернётся ли температура продукта к 40 °C после поворота жалюзи?', 'При повороте с 90° до 20° температура достигает примерно 46,5 °C. На графике видно, как регулятор возвращает её к уставке.', 'air', 'Посмотреть эксперимент', '/materials/projectile-motion'],
  ['Подготовить оператора', 'Как действовать при остановке насоса?', 'В тренажёре ИСУЛ можно сравнить два варианта действий оператора и разобрать, за какие решения начисляются и снимаются баллы.', 'isl', 'Перейти к разбору', '/materials?kind=articles'],
  ['Провести лабораторную работу', 'Как сопротивление влияет на колебания напряжения?', 'Сравните заряд конденсатора в двух режимах RLC-цепи при одинаковых ёмкости и индуктивности.', 'damping', 'Открыть модель', '/materials/dc-circuit'],
]

export function Tasks() {
  const [index, select] = useState(0)
  const [, question, , id] = tasks[index]
  useEffect(() => {
    const restore = () => {
      if (location.hash === '#workflow') select(0)
    }
    window.addEventListener('hashchange', restore)
    return () => window.removeEventListener('hashchange', restore)
  }, [])

  return <section id="workflow" className={s.section}>
    <div className={`shell ${s.wrap}`} id="tasks">
      <p className="eyebrow">Задачи</p>
      <h2 className="ox-title">Что проверить на модели</h2>
      <div className={s.layout}>
        <div className={s.menu} role="group" aria-label="Выберите задачу">
          {tasks.map(([name, title, body, , action, url], i) => (
            <div key={name} className={s.item}>
              <button type="button" aria-expanded={index === i} aria-controls={`task-info-${i} task-panel`}
                onClick={() => select(i)}>
                <span aria-hidden="true">0{i+1}</span>{name}
              </button>
              <div id={`task-info-${i}`} hidden={index !== i} className={s.info}>
                <p>{title}</p>
                <p>{body}</p>
                <a className="ox-more" href={url}>{action} →</a>
              </div>
            </div>
          ))}
        </div>
        <div id="task-panel" className={s.visual} aria-label={question} role="region">
          {index === 0 ? <Workflow initialIndex={16} /> : (
            <div key={id} className="ox-screen">
              <video src={id === 'air' ? '/gas/air.mp4' : '/images/home/'+id+'.mp4'}
                poster={'/images/home/response-'+(id==='damping'?'rlc':id)+'.webp'}
                controls playsInline preload="none" aria-label={question}/>
            </div>
          )}
        </div>
      </div>
    </div>
  </section>
}

const questions = [
  ['Какая версия нужна для моего компьютера?', 'На странице загрузки доступны установщик для Windows x64 и учебная сборка Linux x86_64 в формате RPM. Для обеих систем действует единая анкета. Если вы вошли в аккаунт, повторно вводить данные не нужно. Совместимость с конкретной ОС и требования для большой модели уточните перед установкой.'],
  ['Можно ли работать в закрытой сети?', 'Для части типовых запросов у помощника есть локальный режим. При обращении к внешней модели нужен доступ к её API. Для закрытого контура заранее согласуйте состав функций и допустимые сетевые подключения.'],
  ['Как проверить обмен с контроллером?', 'В ORPHYS есть клиент и сервер Modbus TCP. Для проверки конкретного контроллера понадобятся его модель и карта регистров. На виртуальном стенде прошивку STM32F769 запускали в эмуляторе Renode. Испытания на физической плате этим опытом не подтверждены.'],
  ['Как устроено обучение на тренажёре?', 'В сценарии ИСУЛ инструктор задаёт событие, например отключение насоса. Оператор работает с пультом, после чего можно разобрать последовательность действий и оценку по правилам сценария.'],
  ['Как обсудить пилот, разработку модели или обучение?', 'Опишите технологический процесс, доступные исходные данные и критерий успешного испытания. Для первого обращения достаточно краткого письма без производственной документации.'],
  ['Где узнать условия лицензирования и поддержки?', 'Напишите на support@orphys.ru. Укажите назначение модели, число рабочих мест и требования к сопровождению. Для технического вопроса добавьте версию ORPHYS и операционную систему.'],
]
export function Implementation(){
  return <section className="shell ox-tasks ox-faq" id="implementation">
    <div><p className="eyebrow">Внедрение</p><h2 className="ox-title">Вопросы перед запуском</h2><a className="ox-more" href="/contacts/">Связаться с командой →</a></div>
    <div>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  </section>
}
