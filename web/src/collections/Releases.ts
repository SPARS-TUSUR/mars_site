import type { CollectionConfig } from 'payload'

import { adminOnly, editorialTeam } from '../lib/access'

export const Releases: CollectionConfig = {
  slug: 'releases',
  labels: { singular: 'Версия дистрибутива', plural: 'Версии дистрибутива' },
  admin: { group: 'Дистрибутив', useAsTitle: 'version', defaultColumns: ['version', 'platform', 'active', '_status'] },
  access: { create: editorialTeam, delete: adminOnly, read: editorialTeam, update: editorialTeam },
  upload: {
    staticDir: process.env.RELEASES_DIR || 'private-releases',
    mimeTypes: ['application/octet-stream', 'application/x-msdownload', 'application/zip'],
  },
  versions: { drafts: true, maxPerDoc: 12 },
  hooks: {
    afterChange: [async ({ doc, req }) => {
      if (doc.active && doc._status === 'published') {
        await req.payload.update({ collection: 'releases', overrideAccess: true, where: { and: [{ id: { not_equals: doc.id } }, { active: { equals: true } }] }, data: { active: false } })
      }
      return doc
    }],
  },
  fields: [
    { name: 'version', type: 'text', required: true, label: 'Версия' },
    { name: 'platform', type: 'select', required: true, defaultValue: 'windows', options: [{ label: 'Windows', value: 'windows' }] },
    { name: 'releaseDate', type: 'date', required: true, label: 'Дата выпуска' },
    { name: 'changelog', type: 'textarea', label: 'Что изменилось' },
    { name: 'checksum', type: 'text', label: 'SHA-256' },
    { name: 'active', type: 'checkbox', defaultValue: false, label: 'Активная версия' },
  ],
}
