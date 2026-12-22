import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { Benchmark, Hero } from './Hero'

it('describes engineering simulation and leaves the download action in the header', () => {
  const { container } = render(<><Hero /><Benchmark /></>)
  expect(container.querySelector('figure img[src="/images/branding/orphys-mark-v1.svg"]')).toBeInTheDocument()
  expect(container.querySelector('.app-window__dots')).toBeNull()
  expect(screen.getByText('Номинальный режим')).toBeInTheDocument()
  expect(screen.queryByText(/Нагрузка 100/)).toBeNull()

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Проверьте установку до запуска')
  expect(screen.getByText('Инженерное моделирование')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Запросить демонстрацию' })).toHaveAttribute('aria-haspopup', 'dialog')
  expect(screen.getByText('support@orphys.ru')).toHaveAttribute('href', 'mailto:support@orphys.ru?subject=Демонстрация%20ORPHYS')
  expect(screen.getByText(/Оставить заявку/)).toHaveAttribute(
    'href',
    'https://orphys.ru/support/?kind=project',
  )
  expect(screen.queryByRole('link', { name: /скачать/i })).toBeNull()
  expect(screen.getByRole('link', { name: /Сверка с Aspen HYSYS/ })).toHaveAttribute('href', '/verification/')
  expect(screen.getByRole('link', { name: 'Выбрать задачу' })).toHaveAttribute('href', '#tasks')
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

it('selects equipment directly and from the list without changing the HYSYS benchmark', () => {
  render(<><Hero /><Benchmark /></>)
  fireEvent.click(screen.getByRole('button', { name: 'Конденсатор' }))
  expect(screen.getByRole('row', { name: /Тепловая нагрузка, МВт/ })).toHaveTextContent('21,94821,907−0,041')
  const picker = screen.getByRole('combobox', { name: 'Аппарат на схеме' })
  for (const [index, name, value] of [
    ['2', 'Ёмкость орошения', '44,511'],
    ['3', 'Охладитель', '0,90671'],
    ['4', 'Ребойлер', '24,650'],
    ['0', 'Колонна', '46,853'],
  ]) {
    fireEvent.change(picker, { target: { value: index } })
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(value)).toBeInTheDocument()
  }
  expect(screen.getByRole('row', { name: /Мощность насоса/ })).toHaveTextContent('+0,0054 %')
})

it('switches the three nominal differences to engineering units', () => {
  render(<><Hero /><Benchmark /></>)
  fireEvent.click(screen.getByRole('button', { name: 'В единицах величины' }))
  for (const value of ['+0,014 кВт', '−1,094 кВт', '+0,00026 МПа'])
    expect(screen.getByText(value)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'В процентах' }))
  expect(screen.getByText('−0,0761 %')).toBeTruthy()
})
