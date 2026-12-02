import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

import { DownloadForm } from './DownloadForm'

it('shows organization fields conditionally and requires consent', async () => {
  const user = userEvent.setup()
  render(<DownloadForm />)
  const submit = screen.getByRole('button', { name: /получить дистрибутив/i })
  expect(submit).toBeDisabled()
  await user.selectOptions(screen.getByLabelText(/тип организации/i), 'individual')
  expect(screen.queryByLabelText(/название организации/i)).not.toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText(/тип организации/i), 'company')
  expect(screen.getByLabelText(/название организации/i)).toBeRequired()
  await user.click(screen.getByRole('checkbox', { name: /согласие/i }))
  expect(submit).toBeEnabled()
})
