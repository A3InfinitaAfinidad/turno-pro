import { useState } from "react"
import { KeyRound, LogIn } from "lucide-react"
import { updatePassword } from "../services/authService"

const getRecoveryError = (error) => {
  const message = String(error?.message || "")
  if (/expired|invalid|otp|token/i.test(message)) return "El enlace ya venció o no es válido. Solicita otro enlace de recuperación."
  return message || "No se pudo actualizar la contraseña."
}

export function PasswordRecoveryScreen({ onDone }) {
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    setSuccess("")
    if (password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres.")
    if (password !== confirmation) return setError("Las contraseñas no coinciden.")

    setBusy(true)
    try {
      await updatePassword(password)
      setSuccess("Contraseña actualizada. Ya puedes iniciar sesión con tu nueva contraseña.")
      setPassword("")
      setConfirmation("")
    } catch (submitError) {
      setError(getRecoveryError(submitError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--color-surface-light)] px-4 py-8">
      <section className="w-full max-w-md rounded-xl border border-[var(--color-line)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-lg bg-[var(--color-rose)] text-white"><KeyRound className="size-5" /></div>
          <div><p className="font-poppins text-xl font-semibold text-[var(--color-ink)]">Nueva contraseña</p><p className="text-sm text-[var(--color-muted)]">Actualiza el acceso a TurnoPro.</p></div>
        </div>
        <form onSubmit={handleSubmit} className="grid gap-4" noValidate>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">Nueva contraseña<input type="password" minLength={6} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="h-11 rounded-lg border border-[var(--color-line)] px-3 outline-none focus:border-[var(--color-rose)]" /></label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">Repite la contraseña<input type="password" minLength={6} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required className="h-11 rounded-lg border border-[var(--color-line)] px-3 outline-none focus:border-[var(--color-rose)]" /></label>
          <button type="submit" disabled={busy} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white disabled:opacity-60"><KeyRound className="size-4" />{busy ? "Actualizando…" : "Actualizar contraseña"}</button>
        </form>
        <p className="mt-3 text-xs text-[var(--color-muted)]">Usa al menos 6 caracteres. Si el enlace no funciona, solicita otro desde el inicio de sesión.</p>
        {success ? <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{success}</div> : null}
        {error ? <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</div> : null}
        {success ? <button type="button" onClick={onDone} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-line)] px-3 text-sm font-semibold text-[var(--color-ink)]"><LogIn className="size-4" />Volver a iniciar sesión</button> : null}
      </section>
    </main>
  )
}
