import { expect, it } from 'vitest'
import { extractLegacyPage } from './extract-legacy-content'

it('extracts title and body while dropping legacy navigation and scripts', () => {
  const result = extractLegacyPage('<header>old</header><main><h1>Справка</h1><p>Текст</p></main><script>alert(1)</script>', 'instructions.html')
  expect(result.title).toBe('Справка')
  expect(result.html).toContain('<p>Текст</p>')
  expect(result.html).not.toContain('<script')
})
