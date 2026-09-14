import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { BasePayload } from 'payload'

type SeedItem = { title: string; slug: string; kind: 'news' | 'project' | 'publication' | 'help' | 'example' | 'video'; category?: string; summary: string; paragraphs: string[]; variant?: 'standard' | 'wide' | 'featured' }

function lexical(paragraphs: string[]) {
  return { root: { type: 'root' as const, version: 1, format: '' as const, indent: 0, direction: 'ltr' as const, children: paragraphs.map((text) => ({ type: 'paragraph' as const, version: 1, format: '' as const, indent: 0, direction: 'ltr' as const, children: [{ type: 'text' as const, version: 1, text, format: 0, mode: 'normal' as const, style: '', detail: 0 }] })) } }
}

export async function seedSite(payload: BasePayload, baseDir = process.cwd()) {
  const dataDir = path.join(baseDir, 'seed-data')
  const items = JSON.parse(await readFile(path.join(dataDir, 'content.json'), 'utf8')) as SeedItem[]
  const settings = JSON.parse(await readFile(path.join(dataDir, 'site-settings.json'), 'utf8')) as Record<string, unknown>
  await payload.updateGlobal({ slug: 'site-settings', overrideAccess: true, data: settings })
  for (const item of items) {
    const existing = await payload.find({ collection: 'content-items', overrideAccess: true, limit: 1, where: { slug: { equals: item.slug } } })
    const { paragraphs, ...metadata } = item
    const data = { ...metadata, body: lexical(paragraphs), publishedAt: new Date().toISOString(), _status: 'published' as const }
    if (existing.docs[0]) await payload.update({ collection: 'content-items', id: existing.docs[0].id, overrideAccess: true, data })
    else await payload.create({ collection: 'content-items', overrideAccess: true, data })
  }
  const releases = await payload.find({ collection: 'releases', overrideAccess: true, limit: 1 })
  const installer = path.join(dataDir, 'mars-setup.exe')
  if (!releases.docs.length) await payload.create({ collection: 'releases', overrideAccess: true, filePath: installer, data: { version: '2026.09', platform: 'windows', releaseDate: '2026-09-14T00:00:00.000Z', changelog: 'Перенесённая актуальная версия дистрибутива.', checksum: 'cb3a460abe07a8011046eb412b386dd69122ce2fb423daaaeaaeffe00d04a9d0', active: true, _status: 'published' } })
}

export async function ensureInitialAdmin(payload: BasePayload) {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) return
  const existing = await payload.count({ collection: 'users', overrideAccess: true })
  if (existing.totalDocs === 0) await payload.create({ collection: 'users', overrideAccess: true, data: { email, password, role: 'admin', name: 'Администратор' } })
}
