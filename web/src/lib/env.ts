import { z } from 'zod'

const serverEnvSchema = z.object({
  DATABASE_URI: z.string().min(1),
  PAYLOAD_SECRET: z.string().min(32),
  DOWNLOAD_TOKEN_SECRET: z.string().min(32),
  NEXT_PUBLIC_SERVER_URL: z.url(),
  NEXT_PUBLIC_YANDEX_METRICA_ID: z.string().regex(/^\d+$/).optional(),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

export function parseServerEnv(input: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(input)
}

export function getServerEnv(): ServerEnv {
  return parseServerEnv(process.env)
}
