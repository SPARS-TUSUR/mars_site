import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ProductGallery } from './ProductGallery'

describe('ProductGallery', () => {
  it('switches between real product views', () => {
    render(<ProductGallery />)

    const signals = screen.getByRole('button', { name: 'Анализ сигналов' })
    const light = screen.getByRole('button', { name: 'Светлая тема' })

    expect(signals).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: /осциллограммы переходных процессов/i })).toBeInTheDocument()

    fireEvent.click(light)

    expect(light).toHaveAttribute('aria-pressed', 'true')
    expect(signals).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('img', { name: /логическая модель в светлой теме/i })).toHaveAttribute('src', '/images/examples/orphys-avo-logic-light-v1.webp')
  })
})
