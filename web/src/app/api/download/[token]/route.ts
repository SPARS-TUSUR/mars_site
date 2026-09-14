import config from '@payload-config'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { getPayload } from 'payload'

import { verifyDownloadGrant } from '@/lib/download/token'

function error(message: string, status: number) { return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } }) }

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  let grant
  try { grant = verifyDownloadGrant((await params).token) } catch (cause) {
    const message = cause instanceof Error && cause.message.includes('expired') ? 'Ссылка истекла' : 'Недействительная ссылка'
    return error(message, 403)
  }
  const payload = await getPayload({ config })
  let release, downloadRequest
  try {
    [release, downloadRequest] = await Promise.all([
      payload.findByID({ collection: 'releases', id: grant.releaseId, overrideAccess: true }),
      payload.findByID({ collection: 'download-requests', id: grant.requestId, overrideAccess: true }),
    ])
  } catch { return error('Файл не найден', 404) }
  const requestReleaseId = typeof downloadRequest.release === 'object' ? downloadRequest.release.id : downloadRequest.release
  if (String(requestReleaseId) !== grant.releaseId || !release.active || release._status !== 'published' || !release.filename) return error('Файл недоступен', 404)
  if (downloadRequest.downloadedAt) return error('Ссылка уже использована', 410)
  const base = path.resolve(/* turbopackIgnore: true */ process.env.RELEASES_DIR || 'private-releases')
  const filePath = path.resolve(base, path.basename(release.filename))
  if (!filePath.startsWith(`${base}${path.sep}`)) return error('Файл недоступен', 404)
  let file
  try { file = await stat(/* turbopackIgnore: true */ filePath) } catch { return error('Файл не найден', 404) }

  const range = request.headers.get('range')
  let start = 0, end = file.size - 1, status = 200
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (!match) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${file.size}` } })
    start = match[1] ? Number(match[1]) : 0
    end = match[2] ? Number(match[2]) : end
    if (start > end || end >= file.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${file.size}` } })
    status = 206
  }
  await payload.update({ collection: 'download-requests', id: downloadRequest.id, overrideAccess: true, data: { downloadedAt: new Date().toISOString() } })
  const stream = createReadStream(/* turbopackIgnore: true */ filePath, { start, end })
  const downloadName = release.filename.replace(/[\r\n"]/g, '_')
  const headers = new Headers({
    'Accept-Ranges': 'bytes', 'Cache-Control': 'private, no-store',
    'Content-Disposition': `attachment; filename="${downloadName}"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
    'Content-Length': String(end - start + 1), 'Content-Type': release.mimeType || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  })
  if (status === 206) headers.set('Content-Range', `bytes ${start}-${end}/${file.size}`)
  return new Response(Readable.toWeb(stream) as ReadableStream, { status, headers })
}
