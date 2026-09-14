export type ContentKind = 'news' | 'project' | 'publication' | 'help' | 'example' | 'video'
export type CardVariant = 'standard' | 'wide' | 'featured'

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
