'use client'

import Image from 'next/image'
import { useCallback, useRef, useState } from 'react'

import { HeroScope } from './HeroScope'

export function HeroWindow() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [tilt, setTilt] = useState({ rotateX: 1, rotateY: -2, glareX: 50, glareY: 50 })
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const normX = (x / rect.width) * 2 - 1
    const normY = (y / rect.height) * 2 - 1

    // Maximum tilt ±4.5 degrees
    const rotateY = normX * 4.5
    const rotateX = -normY * 4.5

    const glareX = (x / rect.width) * 100
    const glareY = (y / rect.height) * 100

    setTilt({ rotateX, rotateY, glareX, glareY })
  }, [])

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false)
    setTilt({ rotateX: 1, rotateY: -2, glareX: 50, glareY: 50 })
  }, [])

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true)
  }, [])

  return (
    <div
      ref={containerRef}
      className="hero__window-container"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="app-window app-window--hero"
        style={{
          transform: `perspective(1400px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: isHovered ? 'transform 0.12s ease-out' : 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        <div
          className="app-window__glare"
          style={{
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(32, 214, 255, 0.14) 0%, transparent 65%)`,
            opacity: isHovered ? 1 : 0.35,
          }}
          aria-hidden="true"
        />

        <div className="app-window__bar">
          <div className="app-window__dots">
            <span className="dot dot--close" />
            <span className="dot dot--min" />
            <span className="dot dot--max" />
          </div>
          <p>СМ МАРС · Модель системы (МПС активен)</p>
          <div className="app-window__live-badge">
            <span className="app-window__live-ping" />
            <span className="app-window__live-dot" />
            <b>LIVE</b>
          </div>
        </div>

        <div className="app-window__media">
          <Image
            src="/images/mars-schematic.webp"
            alt="Интерфейс СМ МАРС со схемой моделируемой системы"
            width={1500}
            height={806}
            priority
          />
        </div>

        <HeroScope />
      </div>
    </div>
  )
}
