import Image from 'next/image'
import Link from 'next/link'

import { normalizeCardPresentation } from '@/lib/content'
import { ProjectPreview, projectPreviews } from './ProjectPreview'
import type { ContentItemData } from './types'
import '../../../public/styles/release-covers-v1.css'

const kindNames: Record<ContentItemData['kind'], string> = {
  news: 'Новость', project: 'Проект', publication: 'Материал', help: 'Справка', example: 'Пример', video: 'Видео',
}

export function ContentCard({ item }: { item: ContentItemData }) {
  const cover = typeof item.cover === 'object' ? item.cover : null
  const attachment = typeof item.attachment === 'object' ? item.attachment : null
  const presentation = normalizeCardPresentation({
    title: item.title,
    variant: item.variant,
    cover,
    attachmentName: attachment?.filename,
  })
  const preview = item.kind === 'example' ? projectPreviews[item.slug] : null
  const releaseMatch = item.kind === 'news' ? /^mars-release-(\d+)-(\d+)-(\d+)$/.exec(item.slug) : null
  const releaseVersion = releaseMatch?.slice(1).join('.')
  return (
    <article className="content-card" data-variant={presentation.variant} data-preview={preview?.mode}>
      <Link href={`/materials/${item.slug}`} className="content-card__cover" tabIndex={-1} aria-hidden="true">
        {!cover?.url && preview ? <ProjectPreview slug={item.slug} /> : cover?.url ? <Image src={cover.url} alt="" fill sizes="(max-width: 700px) 100vw, 40vw" /> : releaseVersion ? (
          <span className="release-news-cover" data-tone={Number(releaseMatch![3]) % 3}><Image src="/images/news/mars-release-cover-v1.webp" alt="" fill sizes="(max-width: 700px) 100vw, 40vw" /><span className="release-news-cover__label"><span>ORPHYS</span><strong>{releaseVersion}</strong><small>ОБНОВЛЕНИЕ</small></span></span>
        ) : (
          <span className="content-card__fallback" data-testid="cover-fallback"><i />ORPHYS</span>
        )}
      </Link>
      <div className="content-card__body">
        <div className="content-card__meta"><span>{item.category || kindNames[item.kind]}</span>{item.publishedAt && <time dateTime={item.publishedAt}>{new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' }).format(new Date(item.publishedAt))}</time>}</div>
        <h2><Link href={`/materials/${item.slug}`}>{item.title}</Link></h2>
        {item.summary && <p>{item.summary}</p>}
        <Link className="content-card__link" href={`/materials/${item.slug}`}>Открыть <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  )
}
