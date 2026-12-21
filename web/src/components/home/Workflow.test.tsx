import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect } from 'vitest'
import paths from './nativePaths.json'
import runs from './columnRuns.json'
import { Workflow } from './Workflow'
it('keeps ordered native runs on their own time grids and within chart bounds', () => {
  expect(runs).toHaveLength(17)
  runs.forEach((run, i) => {
    expect(run.time[0]).toBe(0)
    expect(run.time.at(-1)).toBe(120)
    expect(run.time.every((t, j) => !j || t > run.time[j - 1])).toBe(true)
    expect(run.feed[0]).toBeCloseTo(144.625 * (1 + (i - 8) * 0.025), 5)
    for (const key of Object.keys(paths[i]) as (keyof (typeof paths)[number])[]) {
      const series = run[key]
      const geometry = paths[i][key]
      expect(series.length).toBe(run.time.length)
      expect(series.every(Number.isFinite)).toBe(true)
      expect(geometry.min).toBe(Math.min(...series))
      expect(geometry.max).toBe(Math.max(...series))
      expect(geometry.path.match(/[ML]/g)).toHaveLength(series.length)
    }
  })
})
it('updates all three curves and reads the same instant across runs', () => {
  render(<Workflow />)
  const slider = screen.getByRole('slider', { name: 'Начальный расход сырья' })
  const graphs = () =>
    screen
      .getAllByRole('img')
      .slice(1)
      .map((svg) => svg.querySelectorAll('path')[1].getAttribute('d'))
  const before = graphs()
  fireEvent.change(slider, { target: { value: '16' } })
  fireEvent.change(screen.getByRole('slider', { name: /Время на графиках/ }), {
    target: { value: '119.5' },
  })
  fireEvent.change(screen.getByRole('slider', { name: /Время на графиках/ }), {
    target: { value: '120' },
  })
  expect(screen.getByText('145,99 т/ч')).toBeTruthy()
  expect(screen.getByText('1601,796 кПа')).toBeTruthy()
  expect(screen.getByText('46,901 °C')).toBeTruthy()
  expect(graphs().every((path, i) => path !== before[i])).toBe(true)
  expect(screen.getByRole('button', { name: 'Увеличить расход' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Уменьшить расход' }))
  expect(slider).toHaveValue('15')
  fireEvent.change(screen.getByRole('slider', { name: /Время на графиках/ }), {
    target: { value: '0' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Номинал' }))
  expect(slider).toHaveValue('8')
  expect(screen.getByText('144,63 т/ч')).toBeTruthy()
  expect(screen.getByText('1600,000 кПа')).toBeTruthy()
  expect(screen.getByText('46,855 °C')).toBeTruthy()
})
it('selects equipment without losing the flow or timeline', () => {
  render(<Workflow />)
  const time = screen.getByRole('slider', { name: /Время на графиках/ })
  fireEvent.change(time, { target: { value: '30' } })
  for (const name of ['Конденсатор', 'Ёмкость орошения', 'Охладитель', 'Ребойлер', 'Колонна']) {
    fireEvent.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('heading', { name })).toBeTruthy()
    expect(time).toHaveValue('30')
    expect(screen.getByRole('slider', { name: 'Начальный расход сырья' })).toHaveValue('13')
  }
  fireEvent.click(document.querySelectorAll('rect')[2])
  expect(screen.getByText('Уровень жидкости')).toBeTruthy()
})

it('plays and pauses a shared clock, then resets the camera', () => {
  render(<Workflow />)
  fireEvent.click(screen.getByRole('button', { name: 'Воспроизвести расчёт' }))
  expect(screen.getByRole('slider', { name: /Время на графиках/ })).toHaveValue('0')
  fireEvent.click(screen.getByRole('button', { name: 'Пауза' }))
  fireEvent.click(screen.getByRole('button', { name: 'Ребойлер' }))
  fireEvent.click(screen.getByRole('button', { name: 'Вся схема' }))
  expect(screen.getByRole('button', { name: 'Приблизить' })).toBeTruthy()
})
