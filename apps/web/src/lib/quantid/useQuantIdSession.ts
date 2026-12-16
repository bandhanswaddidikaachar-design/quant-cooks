import { useEffect, useState } from 'react'
import {
  QUANTID_AUTH_EVENT,
  loadQuantIdSession,
  type QuantIdSession,
} from './flow'

export function useQuantIdSession(): QuantIdSession | null {
  const [session, setSession] = useState<QuantIdSession | null>(null)

  useEffect(() => {
    const sync = () => setSession(loadQuantIdSession())
    sync()
    window.addEventListener(QUANTID_AUTH_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(QUANTID_AUTH_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return session
}
