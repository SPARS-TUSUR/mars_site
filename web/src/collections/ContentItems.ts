import type { CollectionConfig } from 'payload'

import { editorialTeam, publishedOrEditorial } from '../lib/access'

export const ContentItems: CollectionConfig = {
  slug: 'content-items',
  labels: { singular: 'Материал', plural: 'Материалы' },
  admin: {
    group: 'Содержимое',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'publishedAt', '_status'],
  },
  access: {
    create: editorialTeam,
    delete: editorialTeam,
    read: publishedOrEditorial,
    update: editorialTeam,
  },
  versions: { drafts: { autosave: true }, maxPerDoc: 25 },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Название' },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, label: 'Адрес страницы' },
    {
      name: 'kind',
      type: 'select',
      required: true,
      label: 'Раздел',
      options: [
        { label: 'Новости', value: 'news' },
        { label: 'Проекты', value: 'project' },
        { label: 'Публикации и материалы', value: 'publication' },
        { label: 'Справка', value: 'help' },
        { label: 'Пошаговые примеры', value: 'example' },
        { label: 'Видео', value: 'video' },
      ],
    },
    { name: 'summary', type: 'textarea', required: true, label: 'Краткое описание', maxLength: 420 },
    { name: 'body', type: 'richText', label: 'Содержание' },
    { name: 'cover', type: 'upload', relationTo: 'media', label: 'Обложка' },
    { name: 'attachment', type: 'upload', relationTo: 'media', label: 'Файл материала' },
    {
      name: 'videoUrl',
      type: 'text',
      label: 'Ссылка на видео',
      admin: { condition: (_, siblingData) => siblingData?.kind === 'video' },
    },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'standard',
      label: 'Представление',
      options: [
        { label: 'Обычная карточка', value: 'standard' },
        { label: 'Широкая карточка', value: 'wide' },
        { label: 'Закреплённый материал', value: 'featured' },
      ],
    },
    { name: 'category', type: 'text', label: 'Категория', index: true },
    { name: 'publishedAt', type: 'date', label: 'Дата публикации', admin: { position: 'sidebar' } },
    { name: 'priority', type: 'number', defaultValue: 0, label: 'Приоритет', admin: { position: 'sidebar' } },
    {
      name: 'seo',
      type: 'group',
      label: 'Поисковая оптимизация',
      fields: [
        { name: 'title', type: 'text', label: 'SEO-заголовок' },
        { name: 'description', type: 'textarea', label: 'SEO-описание', maxLength: 180 },
      ],
    },
  ],
}
