import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Hero } from './Hero'

it('describes engineering simulation and links to the gated download flow', () => {
  const { container } = render(<Hero />)
  expect(container.querySelector('figure img[src="/images/branding/orphys-mark-v1.svg"]')).toBeInTheDocument()
  expect(container.querySelector('.app-window__dots')).toBeNull()
  expect(screen.getByText('Номинальный режим')).toBeInTheDocument()
  expect(screen.queryByText(/Нагрузка 100/)).toBeNull()

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Испытайте систему до запуска')
  expect(screen.getByText('Инженерное моделирование')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Обсудить проект' })).toHaveAttribute('aria-haspopup', 'dialog')
  expect(screen.getByText('support@orphys.ru')).toHaveAttribute('href', 'mailto:support@orphys.ru')
  expect(screen.getByText(/Оставить заявку/)).toHaveAttribute(
    'href',
    'https://orphys.ru/support/?kind=project',
  )
  expect(screen.getByRole('link', { name: /скачать/i })).toHaveAttribute('href', '/download')
  expect(screen.getByRole('link', { name: 'Посмотреть примеры' })).toHaveAttribute('href', '/examples')
  expect(screen.getByRole('heading', { name: /Aspen HYSYS V14/ })).toBeInTheDocument()
  expect(screen.getByRole('row', { name: /Мощность насоса/ })).toHaveTextContent('259,900259,914+0,0054 %')
  expect(screen.getByAltText(/интерфейс ORPHYS/i)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Увеличить схему' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: /колонной фракционирования/ })).toHaveAttribute(
    'src',
    expect.stringContaining('fractionation-aero-v2.webp'),
  )
  expect(screen.getByRole('row', { name: /Верх колонны/ })).toHaveTextContent('46,8346,853+0,023')
  expect(screen.getByRole('row', { name: /Куб колонны/ })).toHaveTextContent('101,78102,245+0,465')
})
