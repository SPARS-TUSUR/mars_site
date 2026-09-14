import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { DocumentLink } from './DocumentLink'
import type { ContentItemData } from './types'
import { VideoEmbed } from './VideoEmbed'

export function ContentDetail({ item }: { item: ContentItemData }) {
  const attachment = typeof item.attachment === 'object' ? item.attachment : null
  return <main className="page detail-page"><article className="shell detail-page__article"><Link href="/materials" className="detail-page__back">← Все материалы</Link><header><p className="eyebrow">{item.category || item.kind}</p><h1>{item.title}</h1>{item.summary && <p>{item.summary}</p>}</header>{item.videoUrl && <VideoEmbed url={item.videoUrl} title={item.title} />}<div className="rich-content">{item.body && <RichText data={item.body} />}</div>{attachment?.url && <DocumentLink href={attachment.url} filename={attachment.filename} />}</article></main>
}
