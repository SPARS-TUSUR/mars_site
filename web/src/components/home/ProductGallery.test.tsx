import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { ProductGallery } from './ProductGallery'

it('switches among the three captured ORPHYS views', () => {
  render(<ProductGallery />)
  const first = screen.getByRole('button', { name: 'Схема системы' })
  expect(first).toHaveAttribute('aria-pressed', 'true')
  for (const [label, file] of [
    ['Схема системы', '/images/examples/fractionation-aero-v2.webp'],
    ['Логическая модель', '/images/home/control.webp'],
    ['Анализ сигналов', '/images/home/signals.webp'],
  ]) {
    const tab = screen.getByRole('button', { name: label })
    fireEvent.click(tab)
    expect(tab).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img')).toHaveAttribute('src', file)
    expect(screen.getByRole('button', { name: 'Увеличить снимок — ' + label })).toBeInTheDocument()
  }
  expect(first).toHaveAttribute('aria-pressed', 'false')
})

it('uses the full-resolution column for both gallery views and resets zoom on tab change', () => {
  const {container} = render(<ProductGallery />)
  const images = container.querySelectorAll('img')
  expect(images).toHaveLength(2)
  for (const img of images) {
    expect(img).toHaveAttribute('src', '/images/examples/fractionation-aero-v2.webp')
    expect(img).toHaveAttribute('width', '4296')
  }
  fireEvent.click(screen.getByText('Приблизить колонну'))
  expect(screen.getByText('Общий вид')).toHaveAttribute('aria-pressed', 'true')
  fireEvent.click(screen.getByText('Логическая модель'))
  expect(screen.getByText('Приблизить регулятор')).toHaveAttribute('aria-pressed', 'false')
})
