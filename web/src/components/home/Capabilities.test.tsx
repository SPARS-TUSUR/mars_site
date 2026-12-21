import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Capabilities } from './Capabilities'

it.each(['h1', 'h2'] as const)('presents the four capabilities below %s', (heading) => {
  const { container } = render(<Capabilities heading={heading} />)
  const level = heading === 'h1' ? 1 : 2
  expect(screen.getByRole('heading', { level })).toHaveTextContent('Моделирование и испытания')
  expect(screen.getAllByRole('heading', { level: level + 1 })).toHaveLength(4)
  expect(container.querySelectorAll('#capabilities svg[aria-hidden="true"]')).toHaveLength(4)
  expect(screen.getByText(/Hardware-in-the-Loop/)).toBeInTheDocument()
})
