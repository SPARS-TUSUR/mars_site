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
