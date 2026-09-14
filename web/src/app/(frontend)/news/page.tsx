import { ContentListing } from '@/components/content/ContentListing'
import type { ContentItemData } from '@/components/content/types'
import { getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function NewsPage() {
  const items = await getPublishedContent('news')
  return <ContentListing eyebrow="СМ МАРС" title="Новости" description="Новые версии, события и обновления среды моделирования." items={items as ContentItemData[]} />
}
