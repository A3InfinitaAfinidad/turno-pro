import { CheckCircle, Circle, Plus, Trash2 } from "lucide-react"
import clsx from "clsx"
import { useMemo, useState } from "react"
import { formatShortDate } from "../utils/date"

const emptyReminder = {
  id: "",
  title: "",
  dueDate: "",
  category: "Personal",
  priority: "media",
  done: false,
}

export function PersonalReminders({
  reminders,
  onSave,
  onDelete,
  onToggle,
}) {
  const [draft, setDraft] = useState(emptyReminder)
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

    if (!draft.title.trim()) {
      window.alert("Agrega un recordatorio.")
      return
    }

    onSave(draft)
    setDraft(emptyReminder)
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Personal</p>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-ink)]">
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
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"
        >
          <Plus className="size-4" />
          Agregar
        </button>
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
            <button
              type="button"
              onClick={() => onToggle(reminder.id)}
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--color-ivory)] text-[var(--color-sage)]"
              title={reminder.done ? "Marcar pendiente" : "Marcar listo"}
            >
              {reminder.done ? <CheckCircle className="size-5" /> : <Circle className="size-5" />}
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-[var(--color-ink)]">
                {reminder.title}
              </h2>
              <p className="truncate text-sm text-[var(--color-muted)]">
                {reminder.category} · {reminder.dueDate ? formatShortDate(reminder.dueDate) : "Sin fecha"} · {reminder.priority}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(reminder.id)}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-700"
              title="Eliminar"
            >
              <Trash2 className="size-4" />
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
