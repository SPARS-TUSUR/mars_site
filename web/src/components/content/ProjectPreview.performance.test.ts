import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { expect, it } from 'vitest'

const stylesPath = resolve(process.cwd(), 'src/app/(frontend)/globals.css')
const styles = readFileSync(stylesPath, 'utf8')

it('keeps layered project previews on compositor-friendly properties', () => {
  const layerRule = styles.match(/\.project-preview__layer\s*\{([^}]*)\}/)?.[1] ?? ''
  const layerImageRule = styles.match(/\.project-preview__layer img\s*\{([^}]*)\}/)?.[1] ?? ''

  expect(layerRule).not.toMatch(/transition:[^;]*filter/)
  expect(layerRule).toContain('backface-visibility: hidden')
  expect(layerImageRule).toContain('transition: none')
  expect(styles).toContain('.project-preview--layers-3 .project-preview__layer {')
  expect(styles).toContain('translate3d(')
})
