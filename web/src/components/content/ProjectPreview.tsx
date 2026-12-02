import type { CSSProperties } from 'react'
import Image from 'next/image'

type PreviewLayer = {
  src: string
  alt: string
  label?: string
}

type Preview = {
  mode: 'single' | 'layers-2' | 'layers-3'
  layers: PreviewLayer[]
}

export const projectPreviews: Record<string, Preview> = {
  'dc-circuit': {
    mode: 'single',
    layers: [{ src: '/images/examples/orphys-rlc-object-v1.webp', alt: 'RLC-цепь в среде моделирования ORPHYS' }],
  },
  'projectile-motion': {
    mode: 'layers-3',
    layers: [
      { src: '/images/examples/avo-logical.webp', alt: 'Логический уровень модели АВО', label: 'Логический' },
      { src: '/images/examples/avo-object.webp', alt: 'Объектный уровень модели АВО', label: 'Объектный' },
      { src: '/images/examples/orphys-avo-visual-v1.webp', alt: 'Визуальный уровень модели АВО во время расчёта', label: 'Визуальный · live' },
    ],
  },
  'control-system-characteristics': {
    mode: 'single',
    layers: [{ src: '/images/examples/sau-phase-live.webp', alt: 'Фазовая траектория колебательной системы в ORPHYS' }],
  },
  'rlc-time-domain': {
    mode: 'layers-2',
    layers: [
      { src: '/images/examples/vessel-object.webp', alt: 'Объектная схема технологической ёмкости', label: 'Объектная схема' },
      { src: '/images/examples/orphys-vessel-visual-v1.webp', alt: 'Визуальная панель заполнения технологической ёмкости', label: 'Визуальный слой · live' },
    ],
  },
}

export function ProjectPreview({ slug }: { slug: string }) {
  const preview = projectPreviews[slug]
  if (!preview) return null

  return (
    <span className={`project-preview project-preview--${preview.mode} project-preview--${slug}`} data-preview={preview.mode}>
      {preview.layers.map((layer, index) => (
        <span className="project-preview__layer" key={layer.src} style={{ '--layer-index': index } as CSSProperties}>
          <Image src={layer.src} alt={layer.alt} fill sizes="(max-width: 700px) 100vw, 60vw" data-testid="project-preview-image" />
          {layer.label && <span className="project-preview__label">{layer.label}</span>}
        </span>
      ))}
    </span>
  )
}
