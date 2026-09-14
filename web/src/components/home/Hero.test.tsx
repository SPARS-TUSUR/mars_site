import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Hero } from './Hero'

it('describes engineering simulation and links to the gated download flow', () => {
  render(<Hero />)

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('моделирования')
  expect(screen.getByRole('link', { name: /скачать/i })).toHaveAttribute('href', '/download')
  expect(screen.getByAltText(/интерфейс СМ МАРС/i)).toBeInTheDocument()
})
