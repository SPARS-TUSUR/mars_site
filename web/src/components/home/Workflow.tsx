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
            <h2>От схемы до первого расчёта</h2>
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
                {activeStep === 2 && 'Осциллограф ORPHYS · Анализ переходного процесса'}
              </p>
              <b>0{activeStep + 1} / 03</b>
            </div>

            <div key={activeStep} className="workflow__stage-body">
              {activeStep === 0 && (
                <div className="workflow-preview workflow-preview--build">
                  <svg viewBox="0 0 540 250" className="workflow-preview__svg" preserveAspectRatio="xMidYMid meet">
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

                    {/* TOP SIGNAL RAIL (Y=60) */}
                    <path
                      d="M 55 60 H 115 M 175 60 H 205 M 265 60 H 330 H 470 V 80"
                      fill="none"
                      stroke="#20d6ff"
                      strokeWidth="2"
                    />

                    {/* BOTTOM RETURN RAIL (Y=190) - CLOSED LOOP */}
                    <path
                      d="M 55 190 H 330 H 470 V 170"
                      fill="none"
                      stroke="#20d6ff"
                      strokeWidth="2"
                    />

                    {/* CAPACITOR PARALLEL BRANCH (X=330) */}
                    <path
                      d="M 330 60 V 114 M 330 134 V 190"
                      fill="none"
                      stroke="#31e6a4"
                      strokeWidth="2"
                    />

                    {/* GND / GROUND SYMBOL */}
                    <g transform="translate(190, 190)">
                      <line x1="0" y1="0" x2="0" y2="14" stroke="#7ba0b5" strokeWidth="2" />
                      <line x1="-16" y1="14" x2="16" y2="14" stroke="#7ba0b5" strokeWidth="2" />
                      <line x1="-10" y1="19" x2="10" y2="19" stroke="#7ba0b5" strokeWidth="1.8" />
                      <line x1="-4" y1="24" x2="4" y2="24" stroke="#7ba0b5" strokeWidth="1.5" />
                      <text x="0" y="38" textAnchor="middle" fill="#8cb0c3" fontSize="9.5" fontWeight="bold">GND (Общий)</text>
                    </g>

                    {/* JUNCTION NODES */}
                    <g transform="translate(330, 60)">
                      <circle cx="0" cy="0" r="4.5" fill="#20d6ff" />
                      <text x="0" y="-12" textAnchor="middle" fill="#20d6ff" fontSize="9.5" fontWeight="bold">Узел 1</text>
                    </g>
                    <g transform="translate(330, 190)">
                      <circle cx="0" cy="0" r="4.5" fill="#20d6ff" />
                      <text x="0" y="18" textAnchor="middle" fill="#20d6ff" fontSize="9.5" fontWeight="bold">Узел 0</text>
                    </g>

                    {/* CLOSED LOOP ANIMATED CURRENT PULSES */}
                    <circle r="3.5" fill="#20d6ff" filter="url(#wf-glow)">
                      <animateMotion
                        dur="4.5s"
                        repeatCount="indefinite"
                        path="M 55 190 V 60 H 330 V 190 H 55"
                      />
                    </circle>
                    <circle r="3.5" fill="#31e6a4" filter="url(#wf-glow)">
                      <animateMotion
                        dur="4.5s"
                        begin="2.25s"
                        repeatCount="indefinite"
                        path="M 55 190 V 60 H 330 V 190 H 55"
                      />
                    </circle>
                    <circle r="3" fill="#31e6a4" filter="url(#wf-glow)">
                      <animateMotion
                        dur="5s"
                        begin="1s"
                        repeatCount="indefinite"
                        path="M 330 60 H 470 V 190 H 330"
                      />
                    </circle>

                    {/* COMPONENT 1: SOURCE E(t) */}
                    <g transform="translate(55, 125)">
                      <line x1="0" y1="-65" x2="0" y2="-24" stroke="#20d6ff" strokeWidth="2" />
                      <line x1="0" y1="24" x2="0" y2="65" stroke="#20d6ff" strokeWidth="2" />
                      <circle cx="0" cy="0" r="24" fill="#091b26" stroke="#20d6ff" strokeWidth="2" />
                      {/* Sine wave inside source */}
                      <path d="M -12 0 Q -6 -10 0 0 T 12 0" fill="none" stroke="#20d6ff" strokeWidth="2" />
                      <text x="-6" y="-12" fill="#31e6a4" fontSize="11" fontWeight="bold">+</text>
                      <text x="-6" y="20" fill="#7ba0b5" fontSize="12" fontWeight="bold">−</text>
                      <text x="0" y="38" textAnchor="middle" fill="#eff8ff" fontSize="10.5" fontWeight="bold">E(t) = 24 В</text>
                      <text x="0" y="50" textAnchor="middle" fill="#8cb0c3" fontSize="8.5">Источник</text>
                    </g>

                    {/* COMPONENT 2: RESISTOR R1 */}
                    <g transform="translate(145, 60)">
                      <rect x="-30" y="-11" width="60" height="22" rx="3" fill="#091b26" stroke="#20d6ff" strokeWidth="1.8" />
                      <text x="0" y="-17" textAnchor="middle" fill="#eff8ff" fontSize="10.5" fontWeight="bold">R1 = 50 Ом</text>
                      <text x="0" y="4" textAnchor="middle" fill="#20d6ff" fontSize="9" fontWeight="bold">R1</text>
                    </g>

                    {/* COMPONENT 3: INDUCTOR L1 */}
                    <g transform="translate(235, 60)">
                      <path
                        d="M -30 0 C -30 -15 -15 -15 -15 0 C -15 -15 0 -15 0 0 C 0 -15 15 -15 15 0 C 15 -15 30 -15 30 0"
                        fill="none"
                        stroke="#20d6ff"
                        strokeWidth="2"
                      />
                      <text x="0" y="-17" textAnchor="middle" fill="#eff8ff" fontSize="10.5" fontWeight="bold">L1 = 20 мГн</text>
                      <text x="0" y="17" textAnchor="middle" fill="#8cb0c3" fontSize="8.5">Катушка</text>
                    </g>

                    {/* COMPONENT 4: CAPACITOR C1 (LABELS TO THE LEFT, NO OVERLAP) */}
                    <g transform="translate(330, 124)">
                      {/* Top plate */}
                      <line x1="-18" y1="-5" x2="18" y2="-5" stroke="#31e6a4" strokeWidth="2.5" />
                      {/* Bottom plate */}
                      <line x1="-18" y1="5" x2="18" y2="5" stroke="#31e6a4" strokeWidth="2.5" />
                      {/* Text placed cleanly to the left in the open space */}
                      <text x="-26" y="-3" textAnchor="end" fill="#eff8ff" fontSize="10.5" fontWeight="bold">C1 = 10 мкФ</text>
                      <text x="-26" y="11" textAnchor="end" fill="#31e6a4" fontSize="8.5">Конденсатор</text>
                    </g>

                    {/* COMPONENT 5: MEASUREMENT / HIL SCOPE (GENEROUS SPACING) */}
                    <g transform="translate(470, 125)">
                      <rect x="-42" y="-45" width="84" height="90" rx="12" fill="#081822" stroke="#31e6a4" strokeWidth="1.8" />
                      {/* Scope screen area */}
                      <rect x="-32" y="-32" width="64" height="40" rx="5" fill="#030c12" stroke="rgba(49,230,164,0.3)" strokeWidth="1" />
                      <path d="M -24 -12 Q -12 -28 0 -12 T 24 -12" fill="none" stroke="#31e6a4" strokeWidth="1.8" />
                      {/* Terminal badges */}
                      <text x="-36" y="-37" fill="#20d6ff" fontSize="8" fontWeight="bold">V+</text>
                      <text x="-36" y="40" fill="#7ba0b5" fontSize="8" fontWeight="bold">V−</text>
                      {/* Labels inside box */}
                      <text x="0" y="22" textAnchor="middle" fill="#edf8ff" fontSize="9.5" fontWeight="bold">HIL Scope</text>
                      <text x="0" y="34" textAnchor="middle" fill="#31e6a4" fontSize="8">U_вых(t)</text>
                    </g>
                  </svg>

                  <div className="workflow-preview__badge">
                    <span>Контур: <b style={{ color: '#31e6a4' }}>ЗАМКНУТ (RLC-фильтр)</b></span>
                    <span>Метод: <b>МКЦ (Метод компонентных цепей)</b></span>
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
