import { useState } from "react"
import { Eye, EyeOff, LogIn, Mail, UserPlus } from "lucide-react"
import { resetPassword, sendMagicLink, signIn, signUp } from "../services/authService"

export function AuthScreen({ initialError = "" }) {
  const [mode, setMode] = useState("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [status, setStatus] = useState("")
  const [error, setError] = useState(initialError)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    setStatus("")

    try {
      if (mode === "signup") {
        const result = await signUp({ email, password, name })
        setStatus(result.session ? "Cuenta creada." : "Revisa tu correo para confirmar la cuenta.")
      } else {
        await signIn({ email, password })
      }
    } catch (submitError) {
      setError(submitError.message || "No se pudo completar la operación.")
    } finally {
      setBusy(false)
    }
  }

  const handleMagicLink = async () => {
    setBusy(true)
    setError("")
    setStatus("")
    try {
      await sendMagicLink(email)
      setStatus("Te enviamos un enlace de acceso a tu correo.")
    } catch (magicError) {
      setError(magicError.message || "No se pudo enviar el enlace.")
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async () => {
    setBusy(true)
    setError("")
    setStatus("")
    try {
      await resetPassword(email)
      setStatus("Si el correo existe, recibirás instrucciones para recuperar tu contraseña.")
    } catch (resetError) {
      setError(resetError.message || "No se pudo solicitar la recuperación.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--color-surface-light)] px-4 py-8">
      <section className="w-full max-w-md rounded-xl border border-[var(--color-line)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-lg bg-[var(--color-rose)] text-lg font-semibold text-white">T</div>
          <div>
            <p className="font-poppins text-xl font-semibold text-[var(--color-ink)]">TurnoPro</p>
            <p className="text-sm text-[var(--color-muted)]">Gestiona tus horarios con claridad.</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-2 rounded-lg bg-[var(--color-ivory)] p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "signin" ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-muted)]"}`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-muted)]"}`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {mode === "signup" ? (
            <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
              Nombre
              <input value={name} onChange={(event) => setName(event.target.value)} required className="h-11 rounded-lg border border-[var(--color-line)] px-3 outline-none focus:border-[var(--color-rose)]" />
            </label>
          ) : null}
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Correo electrónico
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="h-11 rounded-lg border border-[var(--color-line)] px-3 outline-none focus:border-[var(--color-rose)]" />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Contraseña
            <span className="relative">
              <input
                type={showPassword ? "text" : "password"}
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="h-11 w-full rounded-lg border border-[var(--color-line)] px-3 pr-11 outline-none focus:border-[var(--color-rose)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-ivory)] hover:text-[var(--color-ink)]"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </span>
          </label>
          <button type="submit" disabled={busy} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white disabled:opacity-60">
            {mode === "signin" ? <LogIn className="size-4" /> : <UserPlus className="size-4" />}
            {mode === "signin" ? "Entrar" : "Crear cuenta"}
          </button>
        </form>

        {mode === "signin" ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={handleMagicLink} disabled={busy || !email} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-line)] px-3 text-xs font-semibold text-[var(--color-ink)] disabled:opacity-50">
              <Mail className="size-4" /> Enlace mágico
            </button>
            <button type="button" onClick={handleReset} disabled={busy || !email} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-xs font-semibold text-[var(--color-muted)] disabled:opacity-50">
              Recuperar contraseña
            </button>
          </div>
        ) : null}

        {status ? <p role="status" className="mt-4 text-sm text-emerald-700">{status}</p> : null}
        {error ? <p role="alert" className="mt-4 text-sm text-red-700">{error}</p> : null}
      </section>
    </main>
  )
}
