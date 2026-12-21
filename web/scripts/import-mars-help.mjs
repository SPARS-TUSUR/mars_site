import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'

const sourcePath = process.argv[2]
if (!sourcePath) throw new Error('Pass the path to MARS help/mars-user-guide.html')
const source = await readFile(sourcePath, 'utf8')
const output = path.resolve('public/help')
await mkdir(output, { recursive: true })
async function download(url, destination) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  await mkdir(path.dirname(destination), { recursive: true })
  await writeFile(destination, bytes)
  return bytes.toString('utf8')
}
const katexDir = path.join(output, 'vendor/katex-0.16.11')
const katexBase = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/'
const [katexCss] = await Promise.all([
  download(katexBase + 'katex.min.css', path.join(katexDir, 'katex.min.css')),
  download(katexBase + 'katex.min.js', path.join(katexDir, 'katex.min.js')),
  download(katexBase + 'contrib/auto-render.min.js', path.join(katexDir, 'contrib/auto-render.min.js')),
  download('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css', path.join(output, 'vendor/prism-1.29.0/prism-tomorrow.min.css')),
  download('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js', path.join(output, 'vendor/prism-1.29.0/prism.min.js')),
  download('https://cdn.jsdelivr.net/npm/katex@0.16.11/LICENSE', path.join(katexDir, 'LICENSE')),
  download('https://cdn.jsdelivr.net/npm/prismjs@1.29.0/LICENSE', path.join(output, 'vendor/prism-1.29.0/LICENSE')),
])
const fonts = [...new Set([...katexCss.matchAll(/url\((fonts\/[^)]+)\)/g)].map(match => match[1]))]
await Promise.all(fonts.map(font => download(katexBase + font, path.join(katexDir, font))))
let html = source
  .replace('<div class="brand-mark">M</div>', '<img src="/images/branding/mark-64.png" width="42" height="42" alt="MARS">')
  .replace('<title>', '<link rel="icon" href="/images/branding/favicon.ico">\n<title>')
  .replaceAll('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/', '/help/vendor/katex-0.16.11/')
  .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-tomorrow.min.css', '/help/vendor/prism-1.29.0/prism-tomorrow.min.css')
  .replaceAll('https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js', '/help/vendor/prism-1.29.0/prism.min.js')
  .replace('<button class="icon-btn" id="theme-toggle" title="Сменить тему">◐</button>', '<a class="icon-btn site-back" href="/">← На сайт</a>')
  .replace('<meta name="color-scheme" content="dark light">', '<meta name="color-scheme" content="dark">')
  .replace(/<table\b[^>]*class=(['"])prop-table\1[^>]*>[\s\S]*?<\/table>/g, table => `<div class="table-scroll component-table">${table}</div>`)
  .replace('</head>', `<style>
/* Website palette; guide content and interactive controls come from MARS. */
:root{--bg:#061019;--bg2:#081722;--panel:#0a1823;--panel2:#102431;--panel3:#16303d;--text:#edf8ff;--muted:#9bb0be;--soft:#bfd0da;--line:#23404c;--accent:#20d6ff;--accent2:#31e6a4;--code:#080e16;color-scheme:dark}
body{background:var(--bg)}.site-back{white-space:nowrap;text-decoration:none;font-size:13px}
.content{overflow-wrap:anywhere}.passport-title-row>div:first-child{min-width:0}
.callout strong{white-space:normal;min-width:0}.callout>div,.steps li>div,.passport-note>div{min-width:0}
.katex-display{max-width:100%;overflow-x:auto;overflow-y:hidden}
.katex{position:relative}.katex>.katex-mathml{left:0;top:0}
.component-table{margin:12px 0;border:0}.component-table .prop-table{margin:0}
@media(max-width:620px){.component-table .prop-table{min-width:560px}.component-table td{overflow-wrap:normal}}
@media print{.site-back{display:none}}
</style></head>`)
  .replace('</body>', `<script>
document.addEventListener('click', function(event) {
  if (event.target instanceof Element && event.target.closest('.search-result')) document.body.classList.remove('nav-open');
}, true);
</script></body>`)
await writeFile(path.join(output, 'mars-user-guide.html'), html)
await writeFile(path.join(output, 'source.json'), JSON.stringify({
  source: 'MARS help/mars-user-guide.html',
  sha256: createHash('sha256').update(source).digest('hex'),
  sections: (source.match(/class="doc-section"/g) || []).length,
  components: (source.match(/class="passport-card"/g) || []).length,
  images: (source.match(/<img\b/g) || []).length,
}, null, 2) + '\n')
console.log(`Imported MARS guide to ${output}`)
