import { notFound, redirect } from 'next/navigation'
import { ContentDetail } from '@/components/content/ContentDetail'
import type { ContentItemData } from '@/components/content/types'
import { getContentBySlug } from '@/lib/content'

export const dynamic = 'force-dynamic'
export default async function HelpPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params
  if (!slug?.length || slug.join('/') === 'rukovodstvo-mars') redirect('/help/mars-user-guide.html')
  const item = await getContentBySlug(slug.join('/'))
  if (!item || item.kind !== 'help') notFound()
  return <ContentDetail item={item as ContentItemData} />
}
