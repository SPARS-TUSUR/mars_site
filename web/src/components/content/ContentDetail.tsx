import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { DocumentLink } from './DocumentLink'
import type { ContentItemData } from './types'
import { VideoEmbed } from './VideoEmbed'
import { ExampleDetail } from './ExampleDetail'
import { ContentMath } from './ContentMath'

export function ContentDetail({ item }: { item: ContentItemData }) {
  const attachment = typeof item.attachment === 'object' ? item.attachment : null
  return <main className="page detail-page"><ContentMath /><article className="shell detail-page__article" data-example={item.kind === 'example' || undefined}><Link href={item.kind === 'example' ? '/examples' : '/materials'} className="detail-page__back">← {item.kind === 'example' ? 'Все примеры' : 'Все материалы'}</Link><header><p className="eyebrow">{item.category || item.kind}</p><h1>{item.title}</h1>{item.summary && <p>{item.summary}</p>}</header>{item.videoUrl && <VideoEmbed url={item.videoUrl} title={item.title} />}<div className="rich-content">{item.body && <RichText data={item.body} />}</div>{item.kind === 'example' && <ExampleDetail slug={item.slug} item={item} />}{attachment?.url && <DocumentLink href={attachment.url} filename={attachment.filename} />}</article></main>
}
