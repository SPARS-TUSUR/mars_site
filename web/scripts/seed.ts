import config from '@payload-config'
import { access, readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'
import { ensureInitialAdmin, seedSite } from '../src/lib/seed'

const baseDir = process.cwd()
if (process.argv.includes('--dry')) {
  const content = JSON.parse(await readFile(path.join(baseDir, 'seed-data/content.json'), 'utf8')) as unknown[]
  await access(path.join(baseDir, 'seed-data/mars-setup.exe'))
  console.info(`Seed validation passed: ${content.length} content items and installer found.`)
} else {
  const payload = await getPayload({ config })
  await seedSite(payload, baseDir)
  await ensureInitialAdmin(payload)
  console.info('MARS seed completed.')
  await payload.destroy()
}
