import { fireEvent, render, screen } from '@testing-library/react'
import { it, expect } from 'vitest'
import { Tasks } from './Tasks'

it('opens one interactive calculation and switches to one film at a time', () => {
  const {container} = render(<Tasks />)
  const flow = () => screen.getByRole('slider', {name:'Начальный расход сырья'})
  expect(flow()).toHaveValue('16')
  expect(container.querySelector('video')).toBeNull()
  fireEvent.change(flow(), {target: {value:'0'}})
  expect(flow()).toHaveValue('0')
  for (const [label, file] of [['Проверить автоматику','air'],['Подготовить оператора','isl'],['Провести лабораторную работу','damping']]) {
    fireEvent.click(screen.getByRole('button',{name:label}))
    expect(container.querySelectorAll('video')).toHaveLength(1)
    expect(container.querySelector('video')?.src).toContain(file+'.mp4')
    expect(container.querySelectorAll('[aria-expanded=true]')).toHaveLength(1)
  }
  fireEvent.click(screen.getByRole('button',{name:'Рассчитать режим установки'}))
  expect(flow()).toHaveValue('16')
  expect(container.querySelector('video')).toBeNull()
})
