import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { ContentItems } from './collections/ContentItems'
import { DownloadRequests } from './collections/DownloadRequests'
import { Releases } from './collections/Releases'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { ensureInitialAdmin, seedSite } from './lib/seed'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  onInit: async (payload) => {
    if (process.env.AUTO_SEED === 'true') {
      const existing = await payload.count({ collection: 'content-items', overrideAccess: true })
      if (existing.totalDocs === 0) await seedSite(payload)
    }
    await ensureInitialAdmin(payload)
  },
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' — СМ МАРС',
      description: 'Управление сайтом среды моделирования СМ МАРС',
    },
  },
  collections: [Users, Media, ContentItems, Releases, DownloadRequests],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
  }),
  editor: lexicalEditor(),
  globals: [SiteSettings],
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
