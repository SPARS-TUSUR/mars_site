import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { expect, it } from 'vitest'

const root = resolve(process.cwd(), '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

it('offers non-technical editors cover, gallery and embedded video fields', () => {
  const admin = read('deploy/shared-hosting/public_html/admin/index.php')

  expect(admin).toContain('name="cover"')
  expect(admin).toContain('name="gallery[]"')
  expect(admin).toContain('name="video_url"')
  expect(admin).toContain('data-admin-tab')
})

it('renders uploaded media and videos on shared-hosting content pages', () => {
  const content = read('deploy/shared-hosting/public_html/content.php')
  const router = read('deploy/shared-hosting/app/router.php')
  const schema = read('deploy/shared-hosting/app/schema.sql')

  expect(content).toContain('video_embed_url')
  expect(content).toContain('content-gallery')
  expect(content).toContain('/media/')
  expect(router).toContain("#^/media/([^/]+)$#")
  expect(schema).toContain('CREATE TABLE IF NOT EXISTS content_media')
})

it('loads Yandex Metrica on dynamic pages only after analytics consent', () => {
  const content = read('deploy/shared-hosting/public_html/content.php')

  expect(content).toContain('mars.analytics-consent.v1')
  expect(content).toContain("consent==='accepted'")
  expect(content).toContain("params.get('_ym_debug')")
  expect(content).toContain("params.get('_ym_status-check')")
  expect(content).toContain('mars:consent-change')
  expect(content).toContain('mc.yandex.ru/metrika/tag.js')
  expect(content).toContain("trackLinks:true")
})

it('links the connected counter to its private Yandex dashboard', () => {
  const admin = read('deploy/shared-hosting/public_html/admin/index.php')
  expect(admin).toContain('https://metrika.yandex.ru/dashboard?id=')
  expect(admin).toContain('Открыть статистику')
})
