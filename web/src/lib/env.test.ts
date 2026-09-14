import { describe, expect, it } from 'vitest'

import { parseServerEnv } from './env'

describe('parseServerEnv', () => {
  it('rejects missing secrets and accepts a complete server configuration', () => {
    expect(() => parseServerEnv({ DATABASE_URI: 'postgres://db' })).toThrow()
    expect(
      parseServerEnv({
        DATABASE_URI: 'postgres://db',
        PAYLOAD_SECRET: 'p'.repeat(32),
        DOWNLOAD_TOKEN_SECRET: 'd'.repeat(32),
        NEXT_PUBLIC_SERVER_URL: 'http://localhost:3000',
      }).NEXT_PUBLIC_SERVER_URL,
    ).toBe('http://localhost:3000')
  })
})
