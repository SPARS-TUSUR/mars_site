import { withSeo } from './seo-static.mjs'
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(scriptDir, '../..')
const web = path.join(root, 'web')
const output = path.join(root, 'deploy', 'build')
const publicRoot = path.join(output, 'public_html')
const appRoot = path.join(output, 'mars_app')
if (!output.startsWith(path.join(root, 'deploy') + path.sep)) throw new Error('Unsafe build path')
await rm(output, { recursive: true, force: true })
await mkdir(publicRoot, { recursive: true })
await mkdir(appRoot, { recursive: true })

const staticPages = ['index', 'capabilities', 'contacts', 'download', 'privacy', 'verification']
function directImages(html) {
  return html.replace(/\/_next\/image\?url=([^&"]+)(?:&amp;|&)w=\d+(?:&amp;|&)q=\d+/g, (_, encoded) => decodeURIComponent(encoded))
}
function withSupport(html, hydrated = false) {
  if (!html.includes('</head>') && html.includes('class="guide-header"')) {
    html = html.replace(/<html([^>]*)>/, '<html$1><head>').replace('<body>', '</head><body>')
      .replace('data-theme="light"', 'data-theme="dark"')
  }
  html = html.replace('</head>', '<script defer src="/scripts/experience.js?v=6"></script><script defer src="/scripts/screen.js?v=6"></script></head>')
  if (hydrated) return html.replace('</head>', '<link rel="stylesheet" href="/styles/studio.css?v=studio6"><link rel="stylesheet" href="/styles/experience.css?v=6"><script defer src="/scripts/studio.js?v=studio6"></script><meta data-ox-script="/scripts/support-widget.js?v=studio6"></head>').replace('</body>', '<script defer src="/scripts/static-navigation.js?v=studio6"></script></body>')
  return html.replace('</head>', '<link rel="stylesheet" href="/styles/studio.css?v=studio6"><link rel="stylesheet" href="/styles/experience.css?v=6"><script defer src="/scripts/studio.js?v=studio6"></script></head>').replace('</body>', '<script defer src="/scripts/static-navigation.js?v=studio6"></script><script defer src="/scripts/support-widget.js?v=studio6"></script></body>')
}
for (const page of staticPages) {
  const source = path.join(web, '.next', 'server', 'app', `${page}.html`)
  const destination = page === 'index' ? path.join(publicRoot, 'index.html') : path.join(publicRoot, page, 'index.html')
  await mkdir(path.dirname(destination), { recursive: true })
  let html = withSupport(directImages(await readFile(source, 'utf8')), true)
  if (page === 'download') {
    html = html.replace('support-widget.js?v=studio6', 'support-widget.js?v=platform4')
    html = html.replace('</head>', '<link rel="stylesheet" href="/styles/download-platforms-v3.css?v=platform4"></head>')
    html = html.replace('</head>', '<meta data-ox-script="/scripts/download-platforms-v2.js?v=platform4"></head>')
  }
  await writeFile(destination, withSeo(html, page === 'index' ? '/' : '/' + page + '/'), 'utf8')
}
await cp(path.join(web, '.next', 'static'), path.join(publicRoot, '_next', 'static'), { recursive: true })
await cp(path.join(web, 'public', 'gas'), path.join(publicRoot, 'gas'), { recursive: true })
await cp(path.join(web, 'public', 'images'), path.join(publicRoot, 'images'), { recursive: true })
for (const icon of ['favicon.ico', 'favicon.png']) await cp(path.join(web, 'public', icon), path.join(publicRoot, icon))
await cp(path.join(web, 'public', 'examples-details.json'), path.join(publicRoot, 'examples-details.json'))
await cp(path.join(web, 'public', 'fonts'), path.join(publicRoot, 'fonts'), { recursive: true })
await cp(path.join(web, 'public', 'help'), path.join(publicRoot, 'help'), { recursive: true })
await cp(path.join(root, 'deploy', 'shared-hosting', 'public_html'), publicRoot, { recursive: true, force: true })
await cp(path.join(root, 'deploy', 'shared-hosting', 'app'), appRoot, { recursive: true })
const supportPage = path.join(publicRoot, 'support', 'index.php')
await writeFile(supportPage, (await readFile(supportPage, 'utf8')).replace('</head>', '<link rel="stylesheet" href="/styles/studio.css?v=studio6"><script defer src="/scripts/studio.js?v=studio6"></script></head>'), 'utf8')
const helpPage = path.join(publicRoot, 'help', 'mars-user-guide.html')
await writeFile(helpPage, withSeo(withSupport(await readFile(helpPage, 'utf8')), '/help/'), 'utf8')
await cp(path.join(web, 'seed-data', 'content.json'), path.join(appRoot, 'content.json'))
await cp(path.join(web, 'public', 'examples-details.json'), path.join(appRoot, 'examples-details.json'))
await cp(path.join(web, 'seed-data', 'mars-setup.exe'), path.join(appRoot, 'mars-setup.exe'))
console.info(`Shared-hosting package prepared at ${output}`)
