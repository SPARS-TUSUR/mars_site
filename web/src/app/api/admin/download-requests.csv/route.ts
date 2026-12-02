import config from '@payload-config'
import { getPayload } from 'payload'

function csv(value: unknown) {
  let text = value == null ? '' : String(value)
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const auth = await payload.auth({ headers: request.headers })
  if (!auth.user || !('role' in auth.user) || auth.user.role !== 'admin') return new Response('Forbidden', { status: 403 })
  const result = await payload.find({ collection: 'download-requests', overrideAccess: true, limit: 10000, sort: '-createdAt', depth: 1 })
  const headers = ['Дата', 'Фамилия', 'Имя', 'Отчество', 'Тип', 'Организация', 'Должность', 'Email', 'Телефон', 'Комментарий', 'Версия', 'Скачано']
  const rows = result.docs.map((item) => {
    const release = typeof item.release === 'object' ? item.release.version : item.release
    return [item.createdAt, item.lastName, item.firstName, item.middleName, item.organizationType, item.organizationName, item.position, item.email, item.phone, item.comment, release, item.downloadedAt].map(csv).join(',')
  })
  const content = `\uFEFF${headers.map(csv).join(',')}\r\n${rows.join('\r\n')}`
  return new Response(content, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="mars-download-requests.csv"', 'Cache-Control': 'no-store' } })
}
