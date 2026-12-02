import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Hero } from './Hero'

it('introduces virtual commissioning and links to the AVO example, pilot and gated download', () => {
  render(<Hero />)

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Проверьте логику управления до пусконаладки',
  )
  expect(screen.getByRole('link', { name: 'Разобрать пример охлаждения' })).toHaveAttribute(
    'href',
    '/materials/projectile-motion',
  )
  expect(screen.getByRole('link', { name: 'Обсудить пилот' }).getAttribute('href')).toMatch(/^\/contacts\/?$/)
  expect(screen.getByRole('link', { name: 'Получить ORPHYS для Windows' }).getAttribute('href')).toMatch(/^\/download\/?$/)
  expect(screen.getByRole('img', { name: /схема контура охлаждения.*ORPHYS/i })).toHaveAttribute(
    'src',
    '/images/examples/orphys-avo-object-v1.webp',
  )
  expect(screen.getByText('Условия эксперимента')).toBeInTheDocument()
  expect(screen.getByText('40 °C')).toBeInTheDocument()
  expect(screen.getByText('100 → 70%')).toBeInTheDocument()
  expect(screen.queryByText('LIVE')).not.toBeInTheDocument()
})
