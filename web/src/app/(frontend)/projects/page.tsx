import { ContentListing } from '@/components/content/ContentListing'
import type { ContentItemData } from '@/components/content/types'
import { getPublishedContent } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function ProjectsPage() {
  const items = await getPublishedContent('project')
  return <ContentListing eyebrow="Практика" title="Проекты" description="Инженерные модели и исследования, выполненные в среде СМ МАРС." items={items as ContentItemData[]} />
}
