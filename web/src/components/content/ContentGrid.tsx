import { ContentCard } from './ContentCard'
import type { ContentItemData } from './types'

export function ContentGrid({ items }: { items: ContentItemData[] }) {
  if (!items.length) return <div className="content-empty"><span>∿</span><h2>Материалы готовятся</h2><p>Новые публикации появятся здесь автоматически.</p></div>
  return <div className="content-grid">{items.map((item) => <ContentCard item={item} key={item.id} />)}</div>
}
