import config from '@payload-config'
import { getPayload } from 'payload'
import { NextResponse } from 'next/server'

import { downloadQuestionnaireSchema } from '@/lib/download/schema'
import { signDownloadGrant } from '@/lib/download/token'

const attempts = new Map<string, number[]>()

function allowed(ip: string) {
  const now = Date.now()
  const recent = (attempts.get(ip) || []).filter((value) => now - value < 60 * 60 * 1000)
  if (recent.length >= 10) return false
  recent.push(now)
  attempts.set(ip, recent)
  return true
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!allowed(ip)) return NextResponse.json({ error: 'Слишком много запросов. Попробуйте позднее.' }, { status: 429 })
  let input: unknown
  try { input = await request.json() } catch { return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 }) }
  const parsed = downloadQuestionnaireSchema.safeParse(input)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Проверьте поля анкеты' }, { status: 400 })
  if (parsed.data.website) return NextResponse.json({ error: 'Некорректный запрос' }, { status: 400 })

  const payload = await getPayload({ config })
  const releases = await payload.find({ collection: 'releases', overrideAccess: true, limit: 1, sort: '-releaseDate', where: { and: [{ active: { equals: true } }, { _status: { equals: 'published' } }] } })
  const release = releases.docs[0]
  if (!release) return NextResponse.json({ error: 'Дистрибутив временно недоступен' }, { status: 503 })
  const fields = { ...parsed.data }
  delete (fields as Partial<typeof fields>).consent
  delete (fields as Partial<typeof fields>).website
  const record = await payload.create({ collection: 'download-requests', overrideAccess: true, data: { ...fields, consentAcceptedAt: new Date().toISOString(), release: release.id } })
  const token = signDownloadGrant({ requestId: String(record.id), releaseId: String(release.id), expiresAt: Date.now() + 10 * 60 * 1000 })
  return NextResponse.json({ downloadUrl: `/api/download/${token}` }, { headers: { 'Cache-Control': 'no-store' } })
}
