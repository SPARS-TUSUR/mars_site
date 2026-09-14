import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    imageSizes: [
      { name: 'card', width: 960, height: 600, position: 'centre' },
      { name: 'hero', width: 1800, height: 1125, position: 'centre' },
    ],
  },
  fields: [
    { name: 'alt', type: 'text', required: true, label: 'Альтернативное описание' },
  ],
}
