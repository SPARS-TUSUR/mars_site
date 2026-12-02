'use client'

import Link from 'next/link'
import { useEffect, useState, type FormEvent } from 'react'
import { trackGoal } from '@/lib/analytics/events'

type Status = { type: 'idle' | 'loading' | 'error' | 'ready'; message?: string; url?: string }

export function DownloadForm() {
  const [organizationType, setOrganizationType] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<Status>({ type: 'idle' })
  const organizationRequired = organizationType === 'company' || organizationType === 'education'
  useEffect(() => { trackGoal('download_form_open') }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus({ type: 'loading' })
    trackGoal('download_form_submit')
    const form = new FormData(event.currentTarget)
    const body: Record<string, unknown> = Object.fromEntries(form.entries())
    body.consent = consent
    try {
      const response = await fetch('/api/download-access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await response.json() as { downloadUrl?: string; error?: string }
      if (!response.ok || !data.downloadUrl) throw new Error(data.error || 'Не удалось подготовить файл')
      setStatus({ type: 'ready', url: data.downloadUrl })
    } catch (error) {
      setStatus({ type: 'error', message: error instanceof Error ? error.message : 'Не удалось подготовить файл' })
    }
  }

  return <form className="download-form" onSubmit={submit}>
    <div className="download-form__grid">
      <label><span>Фамилия *</span><input name="lastName" autoComplete="family-name" required /></label>
      <label><span>Имя *</span><input name="firstName" autoComplete="given-name" required /></label>
      <label><span>Отчество</span><input name="middleName" autoComplete="additional-name" /></label>
      <label><span>Тип организации *</span><select name="organizationType" aria-label="Тип организации" value={organizationType} onChange={(event) => setOrganizationType(event.target.value)} required><option value="">Выберите тип</option><option value="company">Компания</option><option value="education">Учебное заведение</option><option value="individual">Физическое лицо</option></select></label>
      {organizationRequired && <label className="download-form__wide"><span>Название организации *</span><input name="organizationName" aria-label="Название организации" autoComplete="organization" required /></label>}
      {organizationRequired && <label className="download-form__wide"><span>Должность или роль</span><input name="position" autoComplete="organization-title" /></label>}
      <label><span>Электронная почта *</span><input name="email" type="email" autoComplete="email" required /></label>
      <label><span>Телефон</span><input name="phone" type="tel" autoComplete="tel" placeholder="+7 900 000-00-00" /></label>
      <label className="download-form__wide"><span>Комментарий</span><textarea name="comment" rows={4} placeholder="Расскажите, для какой задачи планируете использовать ORPHYS" /></label>
      <label className="honeypot" aria-hidden="true"><span>Сайт</span><input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
    <label className="download-form__consent"><input type="checkbox" name="consent" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Даю согласие на обработку персональных данных в соответствии с <Link href="/privacy/">политикой конфиденциальности</Link>.</span></label>
    {status.type === 'error' && <p className="form-message form-message--error" role="alert">{status.message}</p>}
    {status.type === 'ready' && status.url ? <a className="button button--primary download-form__submit" href={status.url} onClick={() => trackGoal('distribution_download')}>Скачать файл <span aria-hidden="true">↓</span></a> : <button className="button button--primary download-form__submit" type="submit" disabled={!consent || status.type === 'loading'}>{status.type === 'loading' ? 'Подготавливаем…' : 'Получить дистрибутив'} <span aria-hidden="true">→</span></button>}
    <p className="download-form__note">Ссылка действует 10 минут и предназначена для одного скачивания.</p>
  </form>
}
