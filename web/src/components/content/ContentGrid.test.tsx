import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { ContentGrid } from './ContentGrid'

it.each([1, 2, 3, 7])('renders %i items without requiring editor coordinates', (count) => {
  const items = Array.from({ length: count }, (_, index) => ({
    id: String(index), kind: 'publication' as const, title: `Очень длинный заголовок материала ${index}`, slug: `item-${index}`,
  }))
  render(<ContentGrid items={items} />)
  expect(screen.getAllByRole('article')).toHaveLength(count)
  expect(screen.getAllByTestId('cover-fallback')).toHaveLength(count)
})

it('renders curated MARS layers for the AVO example', () => {
  render(<ContentGrid items={[{
    id: 'avo', kind: 'example', title: 'Управление АВО', slug: 'projectile-motion',
  }]} />)

  expect(screen.getAllByTestId('project-preview-image')).toHaveLength(3)
  expect(screen.getByText('Логический')).toBeInTheDocument()
  expect(screen.getByText('Объектный')).toBeInTheDocument()
  expect(screen.getByText('Визуальный · live')).toBeInTheDocument()
})

it('renders object and live visual layers for the vessel example', () => {
  render(<ContentGrid items={[{
    id: 'vessel', kind: 'example', title: 'Заполнение ёмкости', slug: 'rlc-time-domain',
  }]} />)

  expect(screen.getAllByTestId('project-preview-image')).toHaveLength(2)
  expect(screen.getByText('Объектная схема')).toBeInTheDocument()
  expect(screen.getByText('Визуальный слой · live')).toBeInTheDocument()
})

it('marks the RLC preview for a tighter image composition', () => {
  render(<ContentGrid items={[{
    id: 'rlc', kind: 'example', title: 'Переходный процесс в RLC-цепи', slug: 'dc-circuit',
  }]} />)

  expect(screen.getByTestId('project-preview-image').closest('.project-preview')).toHaveClass('project-preview--dc-circuit')
})
