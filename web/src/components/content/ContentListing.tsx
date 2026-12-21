import { GasStudies } from './GasStudies'
import { ContentFilters } from './ContentFilters'
import { ContentGrid } from './ContentGrid'
import type { ContentItemData } from './types'

export function ContentListing({ eyebrow, title, description, items, studies, showFilters = false, materialKind }: { eyebrow: string; title: string; description: string; items: ContentItemData[]; studies?: 'examples' | 'videos'; showFilters?: boolean; materialKind?: string }) {
  const categories = [...new Set(items.map((item) => item.category).filter((value): value is string => Boolean(value)))]
  return <main className="page content-page"><div className="shell"><header className="content-page__header"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></header>{materialKind !== undefined && <nav className="content-filters" aria-label="Категории материалов">{[['', 'Все материалы'], ['news', 'Новости'], ['articles', 'Статьи и видео']].map(([key, label]) => <a className="button" key={key} href={key ? `/materials?kind=${key}` : '/materials'} aria-current={(materialKind === key || (!['news', 'articles'].includes(materialKind) && key === '')) ? 'page' : undefined}>{label}</a>)}</nav>}{showFilters && categories.length > 0 && <ContentFilters categories={categories} />}{studies && <GasStudies videos={studies === 'videos'} />}{(!studies || items.length > 0) && <ContentGrid items={items} />}</div></main>
}
