import { createHmac, timingSafeEqual } from 'node:crypto'

export type DownloadGrant = { requestId: string; releaseId: string; expiresAt: number }

function secret() {
  const value = process.env.DOWNLOAD_TOKEN_SECRET
  if (!value || value.length < 32) throw new Error('DOWNLOAD_TOKEN_SECRET must contain at least 32 characters')
  return value
}

function signature(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

export function signDownloadGrant(grant: DownloadGrant) {
  const payload = Buffer.from(JSON.stringify(grant)).toString('base64url')
  return `${payload}.${signature(payload)}`
}

export function verifyDownloadGrant(token: string): DownloadGrant {
  const [payload, provided, extra] = token.split('.')
  if (!payload || !provided || extra) throw new Error('Invalid download grant')
  const expected = signature(payload)
  const expectedBytes = Buffer.from(expected)
  const providedBytes = Buffer.from(provided)
  if (expectedBytes.length !== providedBytes.length || !timingSafeEqual(expectedBytes, providedBytes)) throw new Error('Invalid download grant')
  let value: unknown
  try { value = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) } catch { throw new Error('Invalid download grant') }
  if (!value || typeof value !== 'object') throw new Error('Invalid download grant')
  const grant = value as Partial<DownloadGrant>
  if (typeof grant.requestId !== 'string' || typeof grant.releaseId !== 'string' || typeof grant.expiresAt !== 'number') throw new Error('Invalid download grant')
  if (grant.expiresAt < Date.now()) throw new Error('Download grant expired')
  return grant as DownloadGrant
}
