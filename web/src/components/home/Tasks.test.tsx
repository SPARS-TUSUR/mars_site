import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect } from 'vitest'
import { Workflow } from './Workflow'
import { Tasks } from './Tasks'

it('keeps the calculation separate and preserves the selected flow across all four films', () => {
  const {container} = render(<><Tasks /><Workflow initialIndex={16} /></>)
  const flow = () => screen.getByRole('slider', {name:'Начальный расход сырья'})
  expect(flow()).toHaveValue('16')
  expect(container.querySelector('#tasks video')?.getAttribute('src')).toContain('column-response.mp4')
  expect(container.querySelector('#tasks #column-flow')).toBeNull()
  expect(container.querySelector('#workflow #column-flow')).toBe(flow())
  expect(screen.getByRole('link',{name:/Изменить расход/})).toHaveAttribute('href','#workflow')
  fireEvent.change(flow(), {target: {value:'0'}})
  expect(flow()).toHaveValue('0')
  for (const [label, file] of [['Проверить автоматику','air'],['Подготовить оператора','isl'],['Провести лабораторную работу','damping']]) {
    fireEvent.click(screen.getByRole('button',{name:label}))
    expect(container.querySelectorAll('video')).toHaveLength(1)
    expect(container.querySelector('video')?.src).toContain(file+'.mp4')
    expect(container.querySelectorAll('[aria-expanded=true]')).toHaveLength(1)
  }
  fireEvent.click(screen.getByRole('button',{name:'Рассчитать режим установки'}))
  expect(flow()).toHaveValue('0')
  expect(container.querySelector('video')?.src).toContain('column-response.mp4')
})
