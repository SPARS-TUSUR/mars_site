import type { CollectionConfig } from 'payload'

import { adminOnly } from '../lib/access'

export const DownloadRequests: CollectionConfig = {
  slug: 'download-requests',
  labels: { singular: 'Заявка на скачивание', plural: 'Заявки на скачивание' },
  admin: { group: 'Дистрибутив', useAsTitle: 'email', defaultColumns: ['createdAt', 'lastName', 'email', 'organizationType', 'release'] },
  access: { create: () => false, delete: adminOnly, read: adminOnly, update: adminOnly },
  fields: [
    { name: 'lastName', type: 'text', required: true, label: 'Фамилия' },
    { name: 'firstName', type: 'text', required: true, label: 'Имя' },
    { name: 'middleName', type: 'text', label: 'Отчество' },
    {
      name: 'organizationType', type: 'select', required: true, label: 'Тип пользователя', options: [
        { label: 'Компания', value: 'company' },
        { label: 'Учебное заведение', value: 'education' },
        { label: 'Физическое лицо', value: 'individual' },
      ],
    },
    { name: 'organizationName', type: 'text', label: 'Название организации' },
    { name: 'position', type: 'text', label: 'Должность или роль' },
    { name: 'email', type: 'email', required: true, index: true, label: 'Электронная почта' },
    { name: 'phone', type: 'text', label: 'Телефон' },
    { name: 'comment', type: 'textarea', label: 'Комментарий' },
    { name: 'consentAcceptedAt', type: 'date', required: true, label: 'Согласие принято' },
    { name: 'release', type: 'relationship', relationTo: 'releases', required: true, label: 'Выданная версия' },
    { name: 'downloadedAt', type: 'date', label: 'Скачивание начато' },
  ],
}
