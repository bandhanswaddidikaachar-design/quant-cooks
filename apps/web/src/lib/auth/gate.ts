import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { readSessionCookie, verifyIdToken } from './id-token'

export const hasServerSession = createServerFn({ method: 'GET' }).handler(async () => {
  const token = readSessionCookie(getRequestHeader('cookie'))
  return Boolean(token && (await verifyIdToken(token)))
})

/** For `beforeLoad`: runs on page loads and on in-app navigation. */
export async function requireSignIn(returnTo: string): Promise<void> {
  if (!(await hasServerSession())) {
    throw redirect({ to: '/signin', search: { return: returnTo } })
  }
}
