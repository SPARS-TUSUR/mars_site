import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { SiteHeader } from './SiteHeader'

it('opens the mobile menu and exposes named navigation links', async () => {
  const user = userEvent.setup()
  render(<SiteHeader settings={{ navigation: [{ label: 'Возможности', href: '/capabilities' }] }} />)

  expect(screen.getByRole('img', { name: 'ORPHYS — Среда инженерного моделирования' })).toHaveAttribute('src', '/images/branding/orphys-silver-v1.svg')
  await user.click(screen.getByRole('button', { name: 'Открыть меню' }))

  expect(screen.getByRole('navigation', { name: 'Мобильная навигация' })).toBeVisible()
  expect(screen.getAllByRole('link', { name: 'Возможности' })[0]).toHaveAttribute('href', '/capabilities')
  expect(screen.getByRole('button', { name: 'Закрыть меню' })).toBeVisible()
  expect(screen.getAllByRole('link', { name: 'Примеры' })).toHaveLength(2)
  expect(screen.getAllByRole('link', { name: 'Примеры' })[0]).toHaveAttribute('href', '/examples')
})

it('keeps keyboard navigation in the mobile menu and restores focus on Escape', async () => {
  const user = userEvent.setup()
  render(<SiteHeader />)
  const opener = screen.getByRole('button', { name: 'Открыть меню' })
  await user.click(opener)
  const close = screen.getByRole('button', { name: 'Закрыть меню' })
  expect(close).toHaveFocus()
  await user.tab({ shift: true })
  expect(screen.getByRole('link', { name: 'Скачать ORPHYS' })).toHaveFocus()
  await user.tab()
  expect(close).toHaveFocus()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog', { name: 'Меню сайта' })).not.toBeInTheDocument()
  expect(opener).toHaveFocus()
})
