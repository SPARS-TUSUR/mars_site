import { load } from 'cheerio'
import path from 'node:path'

export type SeedContentItem = { title: string; slug: string; summary: string; html: string; sourcePath: string }

const titleFallbacks: Record<string, string> = {
  'instructions.html': 'Справка', 'publications.html': 'Публикации', 'projects.html': 'Проекты', 'news.html': 'Новости', 'examples.html': 'Пошаговые примеры',
}

export function extractLegacyPage(html: string, sourcePath: string): SeedContentItem {
  const $ = load(html)
  $('script,style,noscript,header,footer,nav,form,.modal,.no-script-warning,#doc-navigarion').remove()
  $('*').each((_, element) => {
    const attributes = Object.keys('attribs' in element ? element.attribs || {} : {})
    for (const attribute of attributes) {
      if (attribute.toLowerCase().startsWith('on') || attribute === 'style') $(element).removeAttr(attribute)
    }
    for (const attribute of ['href', 'src']) {
      const value = $(element).attr(attribute)
      if (value && /^(javascript:|data:text\/html)/i.test(value.trim())) $(element).removeAttr(attribute)
    }
  })
  const content = $('.WordSection1').first().length ? $('.WordSection1').first() : $('main,article,.main-intro .container').first()
  const root = content.length ? content : $('body')
  const heading = root.find('h1,h2,h3').first().text().replace(/\s+/g, ' ').trim()
  const filename = path.basename(sourcePath)
  const title = heading || titleFallbacks[filename] || $('title').text().trim() || filename
  root.find('h1,h2,h3').first().remove()
  const cleanHtml = root.html()?.trim() || ''
  const plain = root.text().replace(/\s+/g, ' ').trim()
  return { title, slug: path.basename(filename, path.extname(filename)), summary: plain.slice(0, 260), html: cleanHtml, sourcePath }
}
