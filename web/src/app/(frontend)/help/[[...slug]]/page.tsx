import { notFound } from 'next/navigation'
import { ContentListing } from '@/components/content/ContentListing'
import { ContentDetail } from '@/components/content/ContentDetail'
import type { ContentItemData } from '@/components/content/types'
import { getContentBySlug, getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function HelpPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params
  if (slug?.length) {
    const item = await getContentBySlug(slug.join('/'))
    if (!item || item.kind !== 'help') notFound()
    return <ContentDetail item={item as ContentItemData} />
  }
  const items = await getPublishedContent('help')
  return <ContentListing eyebrow="Документация" title="Справка" description="Установка, настройка и подробные руководства по СМ МАРС." items={items as ContentItemData[]} />
}
