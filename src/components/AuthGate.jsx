import { useEffect, useState } from "react"
import { AuthScreen } from "./AuthScreen"
import { PasswordRecoveryScreen } from "./PasswordRecoveryScreen"
import { getSession, subscribeToAuthChanges } from "../services/authService"
import { isSupabaseConfigured } from "../services/supabaseClient"

const getRecoveryFromUrl = () => {
  if (typeof window === "undefined") return false
  return window.location.hash.includes("type=recovery") || new URLSearchParams(window.location.search).get("type") === "recovery"
}

const getAuthLinkError = () => {
  if (typeof window === "undefined") return ""
  const params = new URLSearchParams(window.location.search)
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""))
  const message = params.get("error_description") || hashParams.get("error_description")
  return message ? decodeURIComponent(message.replace(/\+/g, " ")) : ""
}

export function AuthGate({ children }) {
  const [session, setSession] = useState(null)
  const [isRecovering, setIsRecovering] = useState(getRecoveryFromUrl)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState("")
  const [authLinkError] = useState(getAuthLinkError)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let mounted = true
    getSession()
      .then((currentSession) => {
        if (mounted) setSession(currentSession)
      })
      .catch((sessionError) => {
        if (mounted) setError(sessionError.message || "No se pudo comprobar la sesión.")
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    const unsubscribe = subscribeToAuthChanges((nextSession, event) => {
      setSession(nextSession)
      if (event === "PASSWORD_RECOVERY") setIsRecovering(true)
      if (event === "SIGNED_OUT") setIsRecovering(false)
    })
    return () => {
      mounted = false
      unsubscribe()
    }
  }, [])

  if (!isSupabaseConfigured) return children
  if (loading) return <main className="grid min-h-screen place-items-center bg-[var(--color-surface-light)] text-sm text-[var(--color-muted)]">Comprobando sesión…</main>
  if (isRecovering && session) return <PasswordRecoveryScreen onDone={() => { setIsRecovering(false); window.location.replace(window.location.origin) }} />
  if (!session) return <AuthScreen initialError={authLinkError} />
  if (error) return <main className="grid min-h-screen place-items-center bg-[var(--color-surface-light)] p-6 text-center text-sm text-red-700">{error}</main>
  return children
}
