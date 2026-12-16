import { Loader2, LogOut, Mail } from 'lucide-react'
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
          : 'QuantMail sign-in could not start. Please try again.',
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
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#2F3336] bg-[#16181C] p-1 ${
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
              compact ? 'h-5 w-5' : 'h-7 w-7'
            }`}
          />
        ) : (
          <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF6B35] to-[#D9381E] font-semibold text-white ${
              compact ? 'h-5 w-5 text-[9px]' : 'h-7 w-7 text-[11px]'
            }`}
          >
            {initialFor(displayName)}
          </span>
        )}

        <span
          className={`min-w-0 flex-col leading-tight pr-1 ${
            compact ? 'hidden xl:flex' : 'hidden sm:flex'
          }`}
        >
          <span className="max-w-[120px] truncate text-[11px] font-medium text-[#EFF3F4]">
            {displayName}
          </span>
          {secondary && (
            <span className="max-w-[140px] truncate text-[10px] text-[#71767B]">
              {secondary}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => logoutQuantId()}
          aria-label="Sign out"
          title="Sign out"
          className={`flex shrink-0 items-center justify-center rounded-full text-[#71767B] transition-colors hover:bg-[#202327] hover:text-[#F91880] ${
            compact ? 'h-5 w-5' : 'h-7 w-7'
          }`}
        >
          <LogOut className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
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
          error ?? 'Sign in with your QuantMail account (QuantID)'
        }
        aria-label={
          busy
            ? 'Connecting to QuantMail'
            : error
              ? 'Retry QuantMail sign-in'
              : 'Sign in with QuantMail'
        }
        className={`inline-flex items-center justify-center gap-2 rounded-full border bg-[#16181C] font-medium transition-colors disabled:opacity-60 ${
          compact
            ? 'h-7 shrink-0 px-2.5 text-[11px]'
            : 'min-h-11 md:min-h-0 md:h-9 px-3.5 py-2 text-xs'
        } ${
          error
            ? 'border-[#F91880]/60 text-[#FBE4EC] hover:border-[#F91880]'
            : 'border-[#2F3336] text-[#EFF3F4] hover:border-[#1D9BF0]/60 hover:bg-[#202327]'
        }`}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#1D9BF0]" />
        ) : (
          <Mail className="h-3.5 w-3.5 shrink-0 text-[#1D9BF0]" />
        )}
        <span className="whitespace-nowrap">
          {busy
            ? 'Connecting…'
            : error
              ? 'Retry QuantMail sign-in'
              : 'Sign in with QuantMail'}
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
