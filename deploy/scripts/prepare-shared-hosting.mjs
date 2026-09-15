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

const staticPages = ['index', 'capabilities', 'contacts', 'download', 'privacy']
function directImages(html) {
  return html.replace(/\/_next\/image\?url=([^&"]+)(?:&amp;|&)w=\d+(?:&amp;|&)q=\d+/g, (_, encoded) => decodeURIComponent(encoded))
}
for (const page of staticPages) {
  const source = path.join(web, '.next', 'server', 'app', `${page}.html`)
  const destination = page === 'index' ? path.join(publicRoot, 'index.html') : path.join(publicRoot, page, 'index.html')
  await mkdir(path.dirname(destination), { recursive: true })
  await writeFile(destination, directImages(await readFile(source, 'utf8')), 'utf8')
}
await cp(path.join(web, '.next', 'static'), path.join(publicRoot, '_next', 'static'), { recursive: true })
await cp(path.join(web, 'public', 'images'), path.join(publicRoot, 'images'), { recursive: true })
await cp(path.join(web, 'public', 'fonts'), path.join(publicRoot, 'fonts'), { recursive: true })
await cp(path.join(root, 'deploy', 'shared-hosting', 'public_html'), publicRoot, { recursive: true, force: true })
await cp(path.join(root, 'deploy', 'shared-hosting', 'app'), appRoot, { recursive: true })
await cp(path.join(web, 'seed-data', 'content.json'), path.join(appRoot, 'content.json'))
await cp(path.join(web, 'seed-data', 'mars-setup.exe'), path.join(appRoot, 'mars-setup.exe'))
console.info(`Shared-hosting package prepared at ${output}`)
