import { ContentListing } from '@/components/content/ContentListing'
import type { ContentItemData } from '@/components/content/types'
import { getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<{ category?: string; kind?: string }> }) {
  const { category, kind } = await searchParams
  const kinds = kind === 'news' ? ['news'] : kind === 'articles' ? ['publication', 'video'] : ['publication', 'video', 'news']
  const items = await getPublishedContent(kinds as ContentItemData['kind'][], category)
  return <ContentListing studies={!category && kind !== 'news' ? 'videos' : undefined} eyebrow="База знаний" title="Материалы" description="Новости, публикации, документы и видео о работе с ORPHYS." items={items as ContentItemData[]} showFilters materialKind={kind || ''} />
}
