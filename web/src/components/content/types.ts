import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

export type ContentItemData = {
  id: string | number
  kind: 'news' | 'project' | 'publication' | 'help' | 'example' | 'video'
  title: string
  slug: string
  summary?: string | null
  body?: SerializedEditorState | null
  cover?: { url?: string | null; alt?: string | null } | number | string | null
  attachment?: { url?: string | null; filename?: string | null } | number | string | null
  videoUrl?: string | null
  variant?: 'standard' | 'wide' | 'featured' | null
  category?: string | null
  publishedAt?: string | null
  exampleSections?: { title: string; text: string }[] | null
  exampleFormula?: string | null
  exampleScreenshots?: { image?: { url?: string | null } | number | string | null; src?: string | null; caption?: string | null }[] | null
}
