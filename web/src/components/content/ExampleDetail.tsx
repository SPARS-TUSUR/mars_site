import details from '../../../public/examples-details.json'
import type { ContentItemData } from './types'

export function ExampleDetail({ slug, item }: { slug: string; item?: ContentItemData }) {
  const fallback = details[slug as keyof typeof details]
  const example = {
    sections: item?.exampleSections ?? fallback?.sections ?? [],
    formula: item?.exampleFormula ?? fallback?.formula ?? '',
    images: item?.exampleScreenshots?.map(screenshot => ({
      src: (typeof screenshot.image === 'object' ? screenshot.image?.url : null) || screenshot.src || '',
      caption: screenshot.caption || 'Схема и результат расчёта',
    })).filter(image => image.src) ?? fallback?.images ?? [],
  }
  if (!example) return null
  return <div className="example-detail">
    <div className="example-detail__sections">{example.sections.map(section => <section key={section.title}><p>{section.text}</p></section>)}</div>
    {example.formula && <aside className="example-detail__formula"><span>Основа расчёта</span><p>{example.formula}</p></aside>}
    {example.images.length > 0 && <section className="example-detail__screens"><h2>Схема и вычисление в ORPHYS</h2><p>Нажмите на скриншот, чтобы рассмотреть схему в полном размере.</p>{example.images.map((image, index) => <figure key={`${image.src}-${index}`}><a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Открыть скриншот: ${image.caption}`}><img src={image.src} alt={image.caption} loading={index === 0 ? 'eager' : 'lazy'} /></a><figcaption><span>{String(index + 1).padStart(2, '0')}</span>{image.caption}</figcaption></figure>)}</section>}
  </div>
}
