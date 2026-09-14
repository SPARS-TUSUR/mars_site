import { ContentFilters } from './ContentFilters'
import { ContentGrid } from './ContentGrid'
import type { ContentItemData } from './types'

export function ContentListing({ eyebrow, title, description, items, showFilters = false }: { eyebrow: string; title: string; description: string; items: ContentItemData[]; showFilters?: boolean }) {
  const categories = [...new Set(items.map((item) => item.category).filter((value): value is string => Boolean(value)))]
  return <main className="page content-page"><div className="shell"><header className="content-page__header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header>{showFilters && categories.length > 0 && <ContentFilters categories={categories} />}<ContentGrid items={items} /></div></main>
}
