import type { GlobalConfig } from 'payload'

import { anyone, editorialTeam } from '../lib/access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Настройки сайта',
  admin: { group: 'Система' },
  access: { read: anyone, update: editorialTeam },
  fields: [
    { name: 'heroTitle', type: 'text', required: true, defaultValue: 'Инженерное моделирование без разрыва между идеей и экспериментом', label: 'Заголовок первого экрана' },
    { name: 'heroDescription', type: 'textarea', required: true, label: 'Описание первого экрана' },
    {
      name: 'navigation', type: 'array', label: 'Навигация', fields: [
        { name: 'label', type: 'text', required: true, label: 'Название' },
        { name: 'href', type: 'text', required: true, label: 'Ссылка' },
      ],
    },
    { name: 'email', type: 'email', label: 'Контактная почта' },
    { name: 'phone', type: 'text', label: 'Контактный телефон' },
    { name: 'address', type: 'textarea', label: 'Адрес' },
    { name: 'footerText', type: 'textarea', label: 'Текст в подвале' },
    { name: 'yandexMetricaId', type: 'text', label: 'Номер Яндекс Метрики' },
  ],
}
