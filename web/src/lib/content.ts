export type ContentKind = 'news' | 'project' | 'publication' | 'help' | 'example' | 'video'
export type CardVariant = 'standard' | 'wide' | 'featured'
import type { Where } from 'payload'

type CardInput = {
  title: string
  variant?: string | null
  cover?: unknown
  attachmentName?: string | null
}

const variants = new Set<CardVariant>(['standard', 'wide', 'featured'])

export function normalizeCardPresentation(item: CardInput): {
  variant: CardVariant
  hasCover: boolean
  fileKind?: string
} {
  const variant = variants.has(item.variant as CardVariant) ? (item.variant as CardVariant) : 'standard'
  const extension = item.attachmentName?.split('.').pop()?.trim().toLowerCase()

  return {
    variant,
    hasCover: Boolean(item.cover),
    ...(extension ? { fileKind: extension } : {}),
  }
}

export async function getPublishedContent(kind?: ContentKind | ContentKind[], category?: string) {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  const payload = await getPayload({ config })
  const kinds = kind ? (Array.isArray(kind) ? kind : [kind]) : undefined
  const conditions: Where[] = [{ _status: { equals: 'published' } }]
  if (kinds) conditions.push({ kind: { in: kinds } })
  if (category) conditions.push({ category: { equals: category } })
  const result = await payload.find({ collection: 'content-items', depth: 1, limit: 100, sort: '-priority,-publishedAt', where: { and: conditions } })
  return result.docs
}

export async function getContentBySlug(slug: string) {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')])
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'content-items', depth: 1, limit: 1, where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] } })
  return result.docs[0] || null
}
