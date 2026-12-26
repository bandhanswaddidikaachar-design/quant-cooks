import { Loader2, LogIn, LogOut } from 'lucide-react'
import { useState } from 'react'
import {
  QuantIdError,
  logoutQuantId,
  startQuantIdSignIn,
} from '../../lib/quantid/flow'
import { useQuantIdSession } from '../../lib/quantid/useQuantIdSession'

function initialFor(value: string): string {
  const trimmed = value.trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : 'Q'
}

export function QuantIdAuthControl({
  compact = false,
}: {
  compact?: boolean
}) {
  const session = useQuantIdSession()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imgFailed, setImgFailed] = useState(false)

  const handleSignIn = async () => {
    setBusy(true)
    setError(null)
    try {
      const authorizeUrl = await startQuantIdSignIn()
      window.location.assign(authorizeUrl)
    } catch (err) {
      setBusy(false)
      setError(
        err instanceof QuantIdError
          ? err.message
          : 'QuantID sign-in could not start. Please try again.',
      )
    }
  }

  if (session) {
    const displayName =
      session.name || session.preferred_username || session.email || session.sub
    const secondary =
      session.email && session.email !== displayName ? session.email : undefined
    const showPicture = Boolean(session.picture) && !imgFailed

    return (
      <div
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2F3336] bg-[#16181C] p-1 ${
          compact ? 'shrink-0' : ''
        }`}
        title={`${displayName}${secondary ? ` · ${secondary}` : ''}`}
      >
        {showPicture ? (
          <img
            src={session.picture}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`shrink-0 rounded-full border border-[#2F3336] object-cover ${
              compact ? 'h-5 w-5' : 'h-8 w-8'
            }`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF6B35] to-[#D9381E] font-semibold text-white ${
              compact ? 'h-5 w-5 text-xs' : 'h-8 w-8 text-xs'
            }`}
          >
            {initialFor(displayName)}
          </span>
        )}

        <span
          className={`min-w-0 flex-col leading-tight pr-1 ${
            compact ? 'hidden xl:flex' : 'hidden lg:flex'
          }`}
        >
          <span className="max-w-[120px] truncate text-xs font-medium text-[#EFF3F4]">
            {displayName}
          </span>
          {secondary && (
            <span className="max-w-[140px] truncate text-xs text-[#9BA1A6]">
              {secondary}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => void logoutQuantId().then(() => window.location.assign('/'))}
          aria-label="Sign out"
          title="Sign out"
          className={`flex shrink-0 items-center justify-center rounded-full text-[#9BA1A6] transition-colors hover:bg-[#202327] hover:text-[#F91880] ${
            compact ? 'h-11 w-11 md:h-5 md:w-5' : 'min-h-11 min-w-11'
          }`}
        >
          <LogOut className={compact ? 'h-3 w-3' : 'h-4 w-4'} />
        </button>
      </div>
    )
  }

  return (
    <div className="inline-flex items-center gap-1.5 min-w-0">
      <button
        type="button"
        onClick={() => void handleSignIn()}
        disabled={busy}
        title={
          error ?? 'Sign in with your QuantID to continue to QuantCooks'
        }
        aria-label={
          busy
            ? 'Connecting to QuantID'
            : error
              ? 'Retry QuantID sign-in'
              : 'Sign in with QuantID'
        }
        className={`inline-flex items-center justify-center gap-2 rounded-full border bg-[#16181C] font-medium transition-colors disabled:opacity-60 ${
          compact
            ? 'min-h-11 shrink-0 px-2.5 text-xs md:h-7 md:min-h-0'
            : 'min-h-11 shrink-0 px-3 sm:px-3.5 py-2 text-xs'
        } ${
          error
            ? 'border-[#F91880]/60 text-[#FBE4EC] hover:border-[#F91880]'
            : 'border-[#2F3336] text-[#EFF3F4] hover:border-[#1D9BF0]/60 hover:bg-[#202327]'
        }`}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#1D9BF0]" />
        ) : (
          <LogIn className="h-3.5 w-3.5 shrink-0 text-[#1D9BF0]" />
        )}
        <span className="whitespace-nowrap">
          {busy ? (
            'Connecting…'
          ) : error ? (
            'Retry sign-in'
          ) : (
            <>
              <span className="sm:hidden">Sign in</span>
              <span className="hidden sm:inline">Sign in with QuantID</span>
            </>
          )}
        </span>
      </button>
      {error && (
        <span role="alert" className="sr-only">
          {error}
        </span>
      )}
    </div>
  )
}
