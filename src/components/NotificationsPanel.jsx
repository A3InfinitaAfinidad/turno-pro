import { Bell, Mail, Send } from "lucide-react"
import { useMemo, useState } from "react"
import { isEmailConfigured, sendEmailNotification } from "../services/emailService"
import { getBlockPeriod, getNextChange } from "../utils/schedule"

const toggleItems = [
  ["shiftChanges", "Cambio de turno"],
  ["weekends", "Sábado y domingo"],
  ["vacations", "Vacaciones"],
  ["personal", "Personal"],
]

export function NotificationsPanel({ settings, onUpdate, blocks }) {
  const [status, setStatus] = useState("")
  const [sending, setSending] = useState(false)
  const nextChange = useMemo(() => getNextChange(blocks), [blocks])

  const handleTest = async () => {
    setSending(true)
    setStatus("")

    const blockText = nextChange.block
      ? `${nextChange.block.name} · ${getBlockPeriod(nextChange.block)}`
      : "Sin bloque próximo"

    try {
      const result = await sendEmailNotification({
        toEmail: settings.email,
        subject: "TurnoPro: prueba de recordatorio",
        message: `Hola Itzel, tu próximo movimiento de turno es: ${blockText}.`,
        payload: { block: blockText },
      })

      setStatus(result.simulated ? "Prueba preparada" : result.message)
    } catch (error) {
      setStatus(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Correo</p>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-ink)]">
          Notificaciones
        </h1>
      </div>

      <div className="rounded-lg border border-[var(--color-line)] bg-white/85 p-4 shadow-[var(--shadow-soft)] sm:p-5">
        <div className="flex items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--color-ivory)] text-[var(--color-rose)]">
            <Mail className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[var(--color-ink)]">
              {isEmailConfigured ? "EmailJS conectado" : "EmailJS en modo prueba"}
            </p>
            <p className="text-sm text-[var(--color-muted)]">
              {settings.email || "Correo pendiente"}
            </p>
          </div>
        </div>

        <label className="mt-4 grid gap-1 text-sm font-medium text-[var(--color-ink)]">
          Correo destino
          <input
            type="email"
            value={settings.email}
            onChange={(event) => onUpdate({ email: event.target.value })}
            className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
          />
        </label>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {toggleItems.map(([key, label]) => (
            <label
              key={key}
              className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-[var(--color-line)] bg-white px-3 py-2"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                <Bell className="size-4 text-[var(--color-sage)]" />
                {label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(settings[key])}
                onChange={() => onUpdate({ [key]: !settings[key] })}
                className="size-5 accent-[var(--color-rose)]"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTest}
            disabled={sending || !settings.email}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"
          >
            <Send className="size-4" />
            {sending ? "Enviando" : "Enviar prueba"}
          </button>
          {status ? <p className="text-sm font-medium text-[var(--color-muted)]">{status}</p> : null}
        </div>
      </div>
    </section>
  )
}
