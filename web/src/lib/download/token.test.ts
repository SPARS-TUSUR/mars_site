import { beforeEach, expect, it } from 'vitest'
import { signDownloadGrant, verifyDownloadGrant } from './token'

beforeEach(() => { process.env.DOWNLOAD_TOKEN_SECRET = 'test-secret-that-is-at-least-32-chars' })

it('rejects tampered and expired download grants', () => {
  const token = signDownloadGrant({ requestId: 'r1', releaseId: 'v1', expiresAt: Date.now() + 60_000 })
  expect(verifyDownloadGrant(token).releaseId).toBe('v1')
  expect(() => verifyDownloadGrant(`${token}x`)).toThrow('Invalid download grant')
  const expired = signDownloadGrant({ requestId: 'r1', releaseId: 'v1', expiresAt: Date.now() - 1 })
  expect(() => verifyDownloadGrant(expired)).toThrow('Download grant expired')
})
