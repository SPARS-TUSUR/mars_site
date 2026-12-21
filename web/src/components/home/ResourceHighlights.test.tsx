import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ResourceHighlights } from './ResourceHighlights'

it('switches local lessons, stops playback and permits a retry', async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  try {
    const { container } = render(<ResourceHighlights />)
    const start = () => screen.getByRole('button', { name: /Смотреть видео/ })
    for (const [name, id] of [
      ['ПИД-регулятор АВО', 'avo'],
      ['Затухание в RLC-цепи', 'damping'],
      ['Блок фракционирования', 'fraction'],
    ]) {
      const tab = screen.getByRole('button', {
        name: new RegExp('^Видео [123]. ' + name),
      })
      fireEvent.click(tab)
      expect(tab).toHaveAttribute('aria-pressed', 'true')
      expect(container.querySelector('video')).toHaveAttribute('src', '/images/home/' + id + '.mp4')
      fireEvent.click(start())
      const media = container.querySelector('video')!
      expect(screen.getByRole('slider', { name: 'Позиция в видео' })).toBeTruthy()
      if (id === 'fraction') {
        fireEvent.timeUpdate(media, { target: { currentTime: 22 } })
        expect(screen.getByText(/Разница составляет 19 мм/)).toBeTruthy()
        fireEvent.seeked(media, { target: { currentTime: 4 } })
        expect(screen.getByText(/двумя часами работы установки/)).toBeTruthy()
      }
    }
    expect(pause).toHaveBeenCalledTimes(2)
    fireEvent.ended(container.querySelector('video')!)
    play.mockRejectedValueOnce(new Error('interrupted'))
    fireEvent.click(start())
    await waitFor(() => expect(screen.getByText(/Не удалось воспроизвести/)).toBeTruthy())
    fireEvent.click(start())
    expect(screen.getByRole('button', { name: 'Полноэкранный режим' })).toBeTruthy()
  } finally {
    vi.restoreAllMocks()
  }
})

it('offers chapters and a measured result for each recording', () => {
  const {container} = render(<ResourceHighlights />)
  const tabs = screen.getAllByRole('button', {name: /^Видео /})
  expect(tabs).toHaveLength(4)
  for(const [index, tab] of tabs.entries()){
    fireEvent.click(tab)
    const chapters = screen.getByRole('group', {name: 'Главы видео'})
    expect(chapters.querySelectorAll('button')).toHaveLength(5)
    expect(chapters.querySelector('[aria-current=step]')).toBeTruthy()
    expect(screen.getByText(['45 → 40 °C', '−5,7 В', '+19 мм', '≈ 46,5 °C'][index])).toBeTruthy()
    expect(container.querySelector('form')).toBeNull()
    if(index === 2) expect(container.querySelector('a[href="#workflow"]')).toBeTruthy()
    else expect(container.querySelector('a[download]')?.getAttribute('href')).toMatch(/mars-lab.json$/)
  }
})
