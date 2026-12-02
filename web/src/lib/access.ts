import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'
type RoleUser = { role?: Role } | null

function roleOf(user: unknown): Role | undefined {
  if (!user || typeof user !== 'object' || !('role' in user)) return undefined
  const role = (user as RoleUser)?.role
  return role === 'admin' || role === 'editor' ? role : undefined
}

export const anyone: Access = () => true
export const authenticated: Access = ({ req }) => Boolean(req.user)
export const adminOnly: Access = ({ req }) => roleOf(req.user) === 'admin'
export const adminFieldOnly: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'
export const editorialTeam: Access = ({ req }) => ['admin', 'editor'].includes(roleOf(req.user) || '')

export const publishedOrEditorial: Access = ({ req }) => {
  if (roleOf(req.user)) return true
  return { _status: { equals: 'published' } }
}
