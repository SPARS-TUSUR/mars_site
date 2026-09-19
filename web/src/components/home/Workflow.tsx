'use client'

import { useState } from 'react'

import { Reveal } from '@/components/ui/Reveal'

const steps = [
  {
    num: '01',
    title: 'Соберите',
    copy: 'Добавьте компоненты и соедините их в понятную инженерную схему.',
    tag: 'СХЕМОТЕХНИКА',
  },
  {
    num: '02',
    title: 'Настройте',
    copy: 'Задайте параметры модели, выберите численный метод и сценарии эксперимента.',
    tag: 'ПАРАМЕТРИЗАЦИЯ',
  },
  {
    num: '03',
    title: 'Исследуйте',
    copy: 'Запустите расчёт, сравните сигналы, переходные процессы и уточните решение.',
    tag: 'АНАЛИЗ ДАННЫХ',
  },
]

export function Workflow() {
  const [activeStep, setActiveStep] = useState(0)

  return (
    <section className="section section--panel">
      <div className="shell workflow">
        <div className="workflow__left">
          <Reveal className="section-heading section-heading--compact">
            <p className="eyebrow">Рабочий процесс</p>
            <h2>Меньше рутины. Больше инженерной работы.</h2>
          </Reveal>

          <div className="workflow__steps" role="tablist" aria-label="Этапы работы">
            {steps.map((step, index) => {
              const isActive = activeStep === index
              return (
                <div
                  key={step.title}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  className={`workflow__step ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveStep(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setActiveStep(index)
                    }
                  }}
                >
                  <span className="workflow__step-num">{step.num}</span>
                  <div className="workflow__step-content">
                    <div className="workflow__step-header">
                      <h3>{step.title}</h3>
                      <span className="workflow__step-tag">{step.tag}</span>
                    </div>
                    <p>{step.copy}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="workflow__right">
          <div className="workflow__stage">
            <div className="workflow__stage-bar">
              <div className="workflow__stage-dots">
                <span /><span /><span />
              </div>
              <p>
                {activeStep === 0 && 'Редактор схемы · Метод компонентных цепей'}
                {activeStep === 1 && 'Параметры расчёта · Солвер Stiff ODE'}
                {activeStep === 2 && 'Осциллограф МАРС · Анализ переходного процесса'}
              </p>
              <b>0{activeStep + 1} / 03</b>
            </div>

            <div className="workflow__stage-body">
              {activeStep === 0 && (
                <div className="workflow-preview workflow-preview--build">
                  <svg viewBox="0 0 460 250" className="workflow-preview__svg" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <linearGradient id="wf-wire" x1="0" x2="1">
                        <stop stopColor="#20d6ff" />
                        <stop offset="1" stopColor="#31e6a4" />
                      </linearGradient>
                      <filter id="wf-glow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Circuit connections */}
                    <path
                      d="M80 125 H150 V80 H230 V125 H310 V125 H380"
                      fill="none"
                      stroke="rgba(32, 214, 255, 0.4)"
                      strokeWidth="2"
                    />
                    <path
                      d="M230 80 V175 H310"
                      fill="none"
                      stroke="rgba(49, 230, 164, 0.4)"
                      strokeWidth="2"
                    />

                    {/* Flowing animated pulse */}
                    <circle r="4" fill="#20d6ff" filter="url(#wf-glow)">
                      <animateMotion
                        dur="4s"
                        repeatCount="indefinite"
                        path="M80 125 H150 V80 H230 V125 H310 V125 H380"
                      />
                    </circle>
                    <circle r="4" fill="#31e6a4" filter="url(#wf-glow)">
                      <animateMotion
                        dur="3.2s"
                        begin="1s"
                        repeatCount="indefinite"
                        path="M150 80 H230 V175 H310"
                      />
                    </circle>

                    {/* Block 1: Source */}
                    <g transform="translate(30, 95)" className="wf-node">
                      <rect width="70" height="60" rx="8" fill="#091b26" stroke="#20d6ff" strokeWidth="1.5" />
                      <circle cx="35" cy="30" r="16" fill="none" stroke="rgba(32,214,255,0.4)" strokeWidth="1.5" />
                      <text x="35" y="34" textAnchor="middle" fill="#edf8ff" fontSize="10" fontWeight="bold">E(t)</text>
                      <text x="35" y="74" textAnchor="middle" fill="#7ba0b5" fontSize="9">Источник</text>
                    </g>

                    {/* Block 2: Inductor / Resistor */}
                    <g transform="translate(195, 50)" className="wf-node">
                      <rect width="70" height="60" rx="8" fill="#091b26" stroke="#20d6ff" strokeWidth="1.5" />
                      <path d="M12 30 H22 C22 22 28 22 28 30 C28 22 34 22 34 30 C34 22 40 22 40 30 C40 22 46 22 46 30 H58" fill="none" stroke="#20d6ff" strokeWidth="1.5" />
                      <text x="35" y="74" textAnchor="middle" fill="#7ba0b5" fontSize="9">Катушка L</text>
                    </g>

                    {/* Block 3: Capacitor */}
                    <g transform="translate(195, 145)" className="wf-node">
                      <rect width="70" height="60" rx="8" fill="#091b26" stroke="#31e6a4" strokeWidth="1.5" />
                      <path d="M15 30 H32 M32 20 V40 M38 20 V40 M38 30 H55" fill="none" stroke="#31e6a4" strokeWidth="1.5" />
                      <text x="35" y="74" textAnchor="middle" fill="#7ba0b5" fontSize="9">Конденсатор C</text>
                    </g>

                    {/* Block 4: Scope */}
                    <g transform="translate(360, 95)" className="wf-node">
                      <rect width="70" height="60" rx="8" fill="#0c2331" stroke="#31e6a4" strokeWidth="2" />
                      <path d="M15 30 Q28 15 35 30 T55 30" fill="none" stroke="#31e6a4" strokeWidth="2" />
                      <text x="35" y="74" textAnchor="middle" fill="#31e6a4" fontSize="9" fontWeight="bold">HIL Измеритель</text>
                    </g>
                  </svg>
                  <div className="workflow-preview__badge">
                    <span>Связь МПС: <b>АКТИВНА</b></span>
                    <span>Узлов цепи: <b>14</b></span>
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="workflow-preview workflow-preview--config">
                  <div className="wf-config-grid">
                    <div className="wf-config-row">
                      <span className="wf-config-label">Численный метод:</span>
                      <span className="wf-config-value wf-config-value--cyan">Многоядерный Stiff ODE (BDF)</span>
                    </div>
                    <div className="wf-config-row">
                      <span className="wf-config-label">Шаг интегрирования (dt):</span>
                      <span className="wf-config-value">1.0e-04 с</span>
                    </div>
                    <div className="wf-config-row">
                      <span className="wf-config-label">Относительная погрешность:</span>
                      <span className="wf-config-value">1.0e-06</span>
                    </div>
                    <div className="wf-config-row">
                      <span className="wf-config-label">Аппаратный HIL-контур:</span>
                      <span className="wf-config-value wf-config-value--green">Подключен (1000 Гц)</span>
                    </div>
                    <div className="wf-config-row">
                      <span className="wf-config-label">Параллельные потоки:</span>
                      <span className="wf-config-value">8 ядер CPU (Автораспределение)</span>
                    </div>
                  </div>
                  <div className="wf-config-status">
                    <span className="wf-pulse-dot" />
                    <span>Параметры проверены. Готов к расчету</span>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="workflow-preview workflow-preview--solve">
                  <div className="wf-chart-container">
                    <svg viewBox="0 0 440 180" className="wf-chart-svg" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="wf-chart-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#31e6a4" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#31e6a4" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Grid */}
                      <path d="M0 30H440 M0 75H440 M0 120H440 M0 165H440" stroke="rgba(145,204,232,0.1)" strokeWidth="1" />
                      <path d="M70 0V180 M160 0V180 M250 0V180 M340 0V180" stroke="rgba(145,204,232,0.1)" strokeWidth="1" />

                      {/* Area Fill */}
                      <path
                        d="M0 160 Q45 20 80 75 T160 85 T250 82 T340 82 L440 82 V170 H0 Z"
                        fill="url(#wf-chart-fill)"
                      />

                      {/* Transient curve 1 */}
                      <path
                        d="M0 160 Q45 20 80 75 T160 85 T250 82 T340 82 L440 82"
                        fill="none"
                        stroke="#31e6a4"
                        strokeWidth="2.4"
                      />

                      {/* Signal 2: Response current */}
                      <path
                        d="M0 140 Q40 40 95 120 T190 98 T280 102 L440 102"
                        fill="none"
                        stroke="#20d6ff"
                        strokeWidth="1.8"
                        strokeDasharray="4 4"
                      />

                      {/* Settling point marker */}
                      <circle cx="80" cy="75" r="4" fill="#31e6a4" />
                      <circle cx="80" cy="75" r="9" fill="none" stroke="#31e6a4" strokeWidth="1" opacity="0.6" />
                    </svg>
                  </div>

                  <div className="wf-chart-meta">
                    <div className="wf-chart-legend">
                      <span><b style={{ background: '#31e6a4' }} /> U_выход (В)</span>
                      <span><b style={{ background: '#20d6ff' }} /> I_катушки (А)</span>
                    </div>
                    <div className="wf-chart-metrics">
                      <div>Время уст.: <b>12.4 мс</b></div>
                      <div>Перерегулирование: <b>3.8%</b></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
