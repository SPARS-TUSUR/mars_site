import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { SiteHeader } from './SiteHeader'

it('opens the mobile menu and exposes named navigation links', async () => {
  const user = userEvent.setup()
  render(<SiteHeader settings={{ navigation: [{ label: 'Возможности', href: '/capabilities' }] }} />)

  await user.click(screen.getByRole('button', { name: 'Открыть меню' }))

  expect(screen.getByRole('navigation', { name: 'Мобильная навигация' })).toBeVisible()
  expect(screen.getAllByRole('link', { name: 'Возможности' })[0]).toHaveAttribute('href', '/capabilities')
  expect(screen.getByRole('button', { name: 'Закрыть меню' })).toBeVisible()
})
