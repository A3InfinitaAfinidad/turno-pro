import { CheckCircle, Circle, Pencil, Plus, Trash2, X } from "lucide-react"
import clsx from "clsx"
import { useMemo, useState } from "react"
import { addDays, parseISO } from "date-fns"
import { formatShortDate } from "../utils/date"
import { reminderSchema } from "../schemas/appSchemas"

const emptyReminder = {
  id: "",
  title: "",
  dueDate: "",
  category: "Personal",
  priority: "media",
  done: false,
  dueTime: "",
  leadMinutes: 0,
  channels: ["app"],
  recurrence: "none",
}

const getChannelLabel = (channels = []) => {
  const labels = []
  if (channels.includes("app")) labels.push("TurnoPro")
  if (channels.includes("email")) labels.push("correo")
  return labels.length ? labels.join(" y ") : "sin canal"
}

const getReminderNotice = (date, leadMinutes, channels) => {
  const channelLabel = getChannelLabel(channels)
  const dateLabel = formatShortDate(date)

  if (leadMinutes === 1440) {
    return `Te avisaremos 1 día antes, el ${formatShortDate(addDays(parseISO(date), -1))}, por ${channelLabel}.`
  }

  if (leadMinutes === 10080) {
    return `Te avisaremos 1 semana antes, el ${formatShortDate(addDays(parseISO(date), -7))}, por ${channelLabel}.`
  }

  if (leadMinutes === 60) {
    return `Te avisaremos 1 hora antes de la hora indicada el ${dateLabel}, por ${channelLabel}.`
  }

  return `Te avisaremos el ${dateLabel} por ${channelLabel}.`
}

export function PersonalReminders({
  reminders,
  onSave,
  onDelete,
  onToggle,
  onMessage = () => {},
}) {
  const [draft, setDraft] = useState(emptyReminder)
  const [status, setStatus] = useState("")
  const sortedReminders = useMemo(
    () =>
      [...reminders].sort((left, right) => {
        if (left.done !== right.done) {
          return Number(left.done) - Number(right.done)
        }

        return left.dueDate.localeCompare(right.dueDate)
      }),
    [reminders],
  )

  const handleSubmit = (event) => {
    event.preventDefault()

    try {
      onSave(reminderSchema.parse(draft))
      setStatus(draft.dueDate
        ? getReminderNotice(draft.dueDate, draft.leadMinutes, draft.channels)
        : `Te avisaremos cuando corresponda por ${getChannelLabel(draft.channels)}.`)
    } catch (error) {
      onMessage(error.message || "Revisa el recordatorio.", "error")
      return
    }
    setDraft(emptyReminder)
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Personal</p>
        <h1 className="font-poppins text-3xl font-semibold text-[var(--color-ink)]">
          Recordatorios
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[var(--color-line)] bg-white/85 p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Recordatorio
            <input
              value={draft.title}
              onChange={(event) =>
                setDraft((current) => ({ ...current, title: event.target.value }))
              }
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Fecha
            <input
              type="date"
              value={draft.dueDate}
              onChange={(event) =>
                setDraft((current) => ({ ...current, dueDate: event.target.value }))
              }
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Categoría
            <select
              value={draft.category}
              onChange={(event) =>
                setDraft((current) => ({ ...current, category: event.target.value }))
              }
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            >
              <option>Personal</option>
              <option>Salud</option>
              <option>Familia</option>
              <option>Turnos</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Prioridad
            <select
              value={draft.priority}
              onChange={(event) =>
                setDraft((current) => ({ ...current, priority: event.target.value }))
              }
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            >
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Hora opcional
            <input type="time" value={draft.dueTime} onChange={(event) => setDraft((current) => ({ ...current, dueTime: event.target.value }))} className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]" />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Avisar
            <select value={String(draft.leadMinutes)} onChange={(event) => setDraft((current) => ({ ...current, leadMinutes: Number(event.target.value) }))} className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]">
              <option value="0">En la fecha</option>
              <option value="60">1 hora antes</option>
              <option value="1440">1 día antes</option>
              <option value="10080">1 semana antes</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Repetición
            <select value={draft.recurrence} onChange={(event) => setDraft((current) => ({ ...current, recurrence: event.target.value }))} className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]">
              <option value="none">Ninguna</option>
              <option value="monthly">Cada mes</option>
              <option value="quarterly">Cada 3 meses</option>
            </select>
          </label>
          <fieldset className="grid gap-2 sm:col-span-2">
            <legend className="text-sm font-medium text-[var(--color-ink)]">Canales activos</legend>
            <div className="flex flex-wrap gap-3 text-sm text-[var(--color-muted)]">
              {[['app', 'Dentro de TurnoPro'], ['email', 'Correo']].map(([channel, label]) => <label key={channel} className="inline-flex items-center gap-2"><input type="checkbox" checked={draft.channels.includes(channel)} onChange={(event) => setDraft((current) => ({ ...current, channels: event.target.checked ? [...new Set([...current.channels, channel])] : current.channels.filter((item) => item !== channel) }))} />{label}</label>)}
            </div>
          </fieldset>
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"
        >
          {draft.id ? <Pencil className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Agregar"}
        </button>
        {draft.id ? <button type="button" onClick={() => setDraft(emptyReminder)} className="mt-2 inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-line)] px-3 text-sm font-semibold text-[var(--color-ink)]"><X className="size-4" />Cancelar edición</button> : null}
        {status ? <p className="mt-3 text-sm text-emerald-700" role="status">{status}</p> : null}
      </form>

      <div className="grid gap-3">
        {sortedReminders.map((reminder) => (
          <article
            key={reminder.id}
            className={clsx(
              "flex items-center justify-between gap-3 rounded-lg border border-[var(--color-line)] bg-white/80 p-4 shadow-sm",
              reminder.done && "opacity-60",
            )}
          >
            <button type="button" onClick={() => onToggle(reminder.id)} className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--color-ivory)] text-[var(--color-sage)]" title={reminder.done ? "Marcar pendiente" : "Marcar listo"}>{reminder.done ? <CheckCircle className="size-5" /> : <Circle className="size-5" />}</button>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-[var(--color-ink)]">
                {reminder.title}
              </h2>
              <p className="truncate text-sm text-[var(--color-muted)]">
                {reminder.category} · {reminder.dueDate ? formatShortDate(reminder.dueDate) : "Sin fecha"} · {reminder.priority} · {getChannelLabel(reminder.channels)}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDraft({ ...emptyReminder, ...reminder, channels: reminder.channels || ["app"], dueTime: reminder.dueTime || "", leadMinutes: reminder.leadMinutes || 0, recurrence: reminder.recurrence || "none" })} className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-primary)]" title="Editar recordatorio"><Pencil className="size-4" /></button>
              <button type="button" onClick={() => onDelete(reminder.id)} className="grid size-9 shrink-0 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-700" title="Eliminar"><Trash2 className="size-4" /></button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
