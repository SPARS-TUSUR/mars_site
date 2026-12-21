import { ContentListing } from '@/components/content/ContentListing'
import type { ContentItemData } from '@/components/content/types'
import { getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function ExamplesPage() {
  const items = await getPublishedContent('example')
  return <ContentListing studies="examples" eyebrow="Обучение" title="Пошаговые примеры" description="Готовые модели и разборы, с которых удобно начать работу." items={items as ContentItemData[]} />
}
