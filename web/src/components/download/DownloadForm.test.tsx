import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { DownloadForm } from './DownloadForm'

it('shows organization fields conditionally and requires consent', async () => {
  const user = userEvent.setup()
  render(<DownloadForm />)
  const submit = screen.getByRole('button', { name: /скачать для windows/i })
  expect(submit).toBeDisabled()
  await user.selectOptions(screen.getByLabelText(/тип организации/i), 'individual')
  expect(screen.queryByLabelText(/название организации/i)).not.toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText(/тип организации/i), 'company')
  expect(screen.getByLabelText(/название организации/i)).toBeRequired()
  await user.click(screen.getByRole('checkbox', { name: /согласие/i }))
  expect(submit).toBeEnabled()
})

it('keeps form fields on platform switch and starts the requested download', async () => {
  const user = userEvent.setup()
  const {container} = render(<><div data-orphys-platforms="" /><DownloadForm /></>)
  const card = container.querySelector<HTMLElement>('[data-orphys-platforms]')!
  const start = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  const request = vi.fn().mockResolvedValue({ok:true, json:async()=>({downloadUrl:'/api/download/test'})})
  vi.stubGlobal('fetch',request)
  try {
    await user.type(screen.getByLabelText(/Фамилия/), 'Тест')
    await user.type(screen.getByLabelText(/^Имя/), 'Иван')
    await user.type(screen.getByLabelText(/Электронная почта/), 'test@example.invalid')
    await user.selectOptions(screen.getByLabelText(/Тип организации/i), 'individual')
    await user.click(screen.getByRole('checkbox'))
    for (const platform of ['linux','windows']) {
      card.dataset.platform = platform
      fireEvent(window, new Event('orphys:platform'))
      expect(screen.getByLabelText(/Фамилия/)).toHaveValue('Тест')
      await user.click(screen.getByRole('button',{name:new RegExp(platform,'i')}))
      expect(JSON.parse(request.mock.calls.at(-1)![1].body).platform).toBe(platform)
      expect(await screen.findByText(/вручную/)).toHaveAttribute('href','/api/download/test')
    }
    expect(start).toHaveBeenCalledTimes(2)
  } finally {
    start.mockRestore()
    vi.unstubAllGlobals()
  }
})
