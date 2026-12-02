'use client'

import { useEffect, useRef, useState } from 'react'

type WaveformMode = 'transient' | 'sine' | 'pulse'

export function HeroScope() {
  const [mode, setMode] = useState<WaveformMode>('transient')
  const [isClient, setIsClient] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const animFrameRef = useRef<number | null>(null)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let t = 0
    let lastTime = performance.now()

    const render = (now: number) => {
      const dt = (now - lastTime) / 1000
      lastTime = now
      t += dt * 2.2

      const width = canvas.width
      const height = canvas.height
      const midY = height / 2

      ctx.clearRect(0, 0, width, height)

      // Draw oscilloscope grid lines
      ctx.strokeStyle = 'rgba(49, 230, 164, 0.12)'
      ctx.lineWidth = 1
      ctx.setLineDash([2, 4])

      // Horizontal divisions
      for (let y = 14; y < height; y += 18) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // Vertical divisions
      for (let x = 20; x < width; x += 28) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      ctx.setLineDash([])

      // Draw center axis
      ctx.strokeStyle = 'rgba(49, 230, 164, 0.22)'
      ctx.beginPath()
      ctx.moveTo(0, midY)
      ctx.lineTo(width, midY)
      ctx.stroke()

      // Calculate waveform path
      ctx.beginPath()
      ctx.strokeStyle = '#31e6a4'
      ctx.lineWidth = 2
      ctx.shadowColor = '#31e6a4'
      ctx.shadowBlur = 10

      let lastX = 0
      let lastY = midY

      for (let x = 0; x < width; x += 1.5) {
        const normX = x / width
        let val = 0

        if (mode === 'transient') {
          // Damped step response (R-L-C circuit transient)
          const omega = 18
          const decay = 3.2
          const phase = (normX * 4 - t * 0.6)
          const localT = ((phase % 4) + 4) % 4
          val = Math.exp(-decay * localT) * Math.sin(omega * localT)
        } else if (mode === 'sine') {
          // Harmonic carrier + modulation
          val = 0.72 * Math.sin(normX * 16 - t * 4) + 0.18 * Math.cos(normX * 32 - t * 2)
        } else {
          // Pulse / PWM with soft transitions
          const phase = (normX * 6 - t * 3) % 2
          const p = phase < 0 ? phase + 2 : phase
          val = p < 1 ? 0.75 : -0.75
        }

        const y = midY - val * (height * 0.38)
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
        lastX = x
        lastY = y
      }
      ctx.stroke()

      // Draw scanning head dot
      ctx.shadowBlur = 14
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(lastX, lastY, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      animFrameRef.current = requestAnimationFrame(render)
    }

    animFrameRef.current = requestAnimationFrame(render)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [isClient, mode])

  return (
    <div className="hero__scope" aria-hidden="true">
      <div className="hero__scope-header">
        <div className="hero__scope-title">
          <span className="hero__scope-dot" />
          <span>CH1 · ВЫХОДНОЙ СИГНАЛ</span>
        </div>
        <div className="hero__scope-modes">
          <button
            type="button"
            className={`hero__scope-btn ${mode === 'transient' ? 'is-active' : ''}`}
            onClick={() => setMode('transient')}
            title="Переходный процесс"
          >
            STEP
          </button>
          <button
            type="button"
            className={`hero__scope-btn ${mode === 'sine' ? 'is-active' : ''}`}
            onClick={() => setMode('sine')}
            title="Гармонический сигнал"
          >
            SIN
          </button>
          <button
            type="button"
            className={`hero__scope-btn ${mode === 'pulse' ? 'is-active' : ''}`}
            onClick={() => setMode('pulse')}
            title="Импульсный сигнал"
          >
            PWM
          </button>
        </div>
      </div>

      <div className="hero__scope-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={320}
          height={72}
          className="hero__scope-canvas"
        />
        {!isClient && (
          <svg viewBox="0 0 240 52" className="hero__scope-fallback">
            <path d="M0 29 C14 5 25 48 40 27 S68 10 81 28 S108 45 123 25 S151 5 165 28 S193 48 207 25 S228 9 240 29" />
          </svg>
        )}
      </div>

      <div className="hero__scope-footer">
        <span>50 mV / DIV</span>
        <span>10 ms / DIV</span>
        <span className="hero__scope-status">REAL-TIME SOLVER</span>
      </div>
    </div>
  )
}
