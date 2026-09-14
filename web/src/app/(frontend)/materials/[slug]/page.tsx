import { notFound } from 'next/navigation'
import { ContentDetail } from '@/components/content/ContentDetail'
import type { ContentItemData } from '@/components/content/types'
import { getContentBySlug } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function MaterialDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const item = await getContentBySlug((await params).slug)
  if (!item) notFound()
  return <ContentDetail item={item as ContentItemData} />
}
