import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ExampleDetail } from './ExampleDetail'

it('displays saved editorial text and screenshots instead of the supplied example', () => {
  render(<ExampleDetail slug="dc-circuit" item={{ id: 1, kind: 'example', slug: 'dc-circuit', title: 'Пример', exampleSections: [{ title: 'Новая задача', text: 'Изменённое описание' }], exampleFormula: 'Новая формула', exampleScreenshots: [{ image: { url: '/media/new.png' }, caption: 'Новый расчёт' }] }} />)
  expect(screen.getByText('Изменённое описание')).toBeInTheDocument()
  expect(screen.getByRole('img')).toHaveAttribute('src', '/media/new.png')
  expect(screen.queryByText('Что моделируем')).not.toBeInTheDocument()
})

it('keeps screenshots and formula removed by the editor removed', () => {
  render(<ExampleDetail slug="dc-circuit" item={{ id: 1, kind: 'example', slug: 'dc-circuit', title: 'Пример', exampleSections: [], exampleFormula: '', exampleScreenshots: [] }} />)
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
  expect(screen.queryByText('Основа расчёта')).not.toBeInTheDocument()
})
