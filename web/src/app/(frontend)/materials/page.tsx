import { ContentListing } from '@/components/content/ContentListing'
import type { ContentItemData } from '@/components/content/types'
import { getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export default async function MaterialsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const items = await getPublishedContent(['publication', 'video'], category)
  return <ContentListing eyebrow="База знаний" title="Материалы" description="Публикации, документы и видео о работе с СМ МАРС." items={items as ContentItemData[]} showFilters />
}
