import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Loader2, Mail, ShieldAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  QuantIdError,
  completeQuantIdSignIn,
  startQuantIdSignIn,
} from '../lib/quantid/flow'

export const Route = createFileRoute('/auth/quantid/callback')({
  component: QuantIdCallbackPage,
})

function QuantIdCallbackPage() {
  const navigate = useNavigate()
  const startedRef = useRef(false)
  const [error, setError] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const run = async () => {
      try {
        await completeQuantIdSignIn(window.location.search)
        await navigate({ to: '/', replace: true })
      } catch (err) {
        if (err instanceof QuantIdError) {
          setError(err.message)
        } else {
          setError('QuantMail sign-in failed. Please try again.')
        }
      }
    }

    void run()
  }, [navigate])

  const handleRetry = async () => {
    setRetrying(true)
    setError(null)
    try {
      const authorizeUrl = await startQuantIdSignIn()
      window.location.assign(authorizeUrl)
    } catch (err) {
      setRetrying(false)
      setError(
        err instanceof QuantIdError
          ? err.message
          : 'QuantMail sign-in could not start. Please try again.',
      )
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#000000] px-4 font-sans text-[#EFF3F4]">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 bg-gradient-to-b from-[#1D9BF0]/10 via-[#FF6B35]/5 to-transparent opacity-70 blur-3xl" />
      </div>

      <main className="relative z-10 w-full max-w-md rounded-2xl border border-[#2F3336] bg-[#16181C] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2F3336] bg-[#202327]">
            {error ? (
              <ShieldAlert className="h-4 w-4 text-[#F91880]" />
            ) : (
              <Mail className="h-4 w-4 text-[#1D9BF0]" />
            )}
          </span>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#71767B]">
              QuantCooks · QuantID
            </div>
            <h1 className="text-base font-bold tracking-tight text-[#EFF3F4]">
              {error ? 'QuantMail sign-in failed' : 'Signing you in…'}
            </h1>
          </div>
        </div>

        {error ? (
          <div className="space-y-4">
            <p
              role="alert"
              className="rounded-xl border border-[#F91880]/40 bg-[#F91880]/10 p-3 text-xs leading-relaxed text-[#FBE4EC]"
            >
              {error}
            </p>
            <p className="text-[11px] text-[#71767B]">
              You are not signed in. No session was saved.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleRetry()}
                disabled={retrying}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#FF6B35] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#ff7b4b] disabled:opacity-60"
              >
                {retrying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Mail className="h-3.5 w-3.5" />
                )}
                <span>{retrying ? 'Connecting…' : 'Try QuantMail again'}</span>
              </button>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[#2F3336] bg-[#202327] px-4 text-xs font-medium text-[#EFF3F4] transition-colors hover:border-[#3E4247]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to QuantCooks</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-[#2F3336] bg-[#0B0D0E] p-3">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1D9BF0]" />
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#EFF3F4]">
                Completing QuantMail verification…
              </div>
              <div className="text-[11px] text-[#71767B]">
                Exchanging your authorization code with QuantID (PKCE S256).
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
