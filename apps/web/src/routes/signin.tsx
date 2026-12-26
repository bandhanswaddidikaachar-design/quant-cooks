import { createFileRoute, redirect } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { SiteShell } from '../components/site/SiteShell'
import siteCss from '../components/site/site.css?url'
import { hasServerSession } from '../lib/auth/gate'
import { safeReturnPath } from '../lib/auth/id-token'
import { QuantIdError, loadQuantIdSession, logoutQuantId, startQuantIdSignIn } from '../lib/quantid/flow'
import { ALIASES, findTool } from '../lib/site/catalog'

export const Route = createFileRoute('/signin')({
  validateSearch: (search: Record<string, unknown>): { return?: string } => ({
    return: safeReturnPath(search.return),
  }),
  beforeLoad: async ({ search }) => {
    if (await hasServerSession()) throw redirect({ href: safeReturnPath(search.return) })
  },
  head: () => ({
    meta: [{ title: 'Sign in | QuantCooks' }],
    links: [{ rel: 'stylesheet', href: siteCss }],
  }),
  component: SignInPage,
})

function SignInPage() {
  const returnTo = safeReturnPath(Route.useSearch().return)
  const slug = returnTo.split(/[/?#]/)[1] ?? ''
  const name = findTool(ALIASES[slug] ?? slug)?.name
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // The server has no session, so do not keep showing this browser as signed in.
  useEffect(() => {
    if (loadQuantIdSession()) void logoutQuantId()
  }, [])

  const signIn = async () => {
    setBusy(true)
    setError('')
    try {
      window.location.assign(await startQuantIdSignIn({ returnTo }))
    } catch (err) {
      setBusy(false)
      setError(err instanceof QuantIdError ? err.message : 'Sign-in could not start. Try again.')
    }
  }

  return (
    <SiteShell>
      <div className="qc-tool">
        <h1>Sign in to continue.</h1>
        <p className="qc-lead">
          {name ? `${name} opens` : 'QuantCooks tools open'} after you sign in with your QuantID.
          You will come back to this page.
        </p>
        <div className="qc-actions">
          <button type="button" className="qc-button" disabled={busy} onClick={() => void signIn()}>
            {busy ? 'Connecting…' : 'Continue with QuantID'}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    </SiteShell>
  )
}
