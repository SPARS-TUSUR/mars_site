import type { CollectionConfig } from 'payload'

import { adminFieldOnly, adminOnly } from '../lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email', group: 'Система' },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: ({ req, id }) => adminOnly({ req }) || req.user?.id === id,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      access: { update: adminFieldOnly },
      options: [
        { label: 'Администратор', value: 'admin' },
        { label: 'Редактор', value: 'editor' },
      ],
    },
    { name: 'name', type: 'text', label: 'Имя' },
  ],
}
