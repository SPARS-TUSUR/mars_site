import { describe, expect, it } from 'vitest'

import { normalizeCardPresentation } from './content'

describe('normalizeCardPresentation', () => {
  it('falls back safely when an editor omits a cover or variant', () => {
    expect(normalizeCardPresentation({ title: 'Материал', cover: null })).toEqual({
      variant: 'standard',
      hasCover: false,
    })
  })

  it('preserves only supported variants', () => {
    expect(normalizeCardPresentation({ title: 'Проект', variant: 'featured', cover: 1 }).variant).toBe('featured')
    expect(normalizeCardPresentation({ title: 'Проект', variant: 'oversized', cover: 1 }).variant).toBe('standard')
  })

  it('derives a normalized file kind from an attachment name', () => {
    expect(normalizeCardPresentation({ title: 'Отчёт', attachmentName: 'model.PDF' }).fileKind).toBe('pdf')
  })
})
