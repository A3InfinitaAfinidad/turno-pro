import { Pencil, Plane, Plus, Trash2, X } from "lucide-react"
import { useMemo, useState } from "react"
import { formatFullDate, formatMonthName, getVacationStats } from "../utils/date"
import { vacationSchema, validateDateRange } from "../schemas/appSchemas"

const emptyVacation = {
  id: "",
  label: "Vacaciones",
  startDate: "",
  endDate: "",
  reminders: [30, 7, 1],
  notes: "",
}

export function VacationsPanel({ vacations, onSave, onDelete, onMessage = () => {} }) {
  const [draft, setDraft] = useState(emptyVacation)
  const sortedVacations = useMemo(
    () => [...vacations].sort((left, right) => left.startDate.localeCompare(right.startDate)),
    [vacations],
  )

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const toggleReminder = (days) => {
    setDraft((current) => {
      const reminders = current.reminders.includes(days)
        ? current.reminders.filter((item) => item !== days)
        : [...current.reminders, days].sort((left, right) => right - left)

      return { ...current, reminders }
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    try {
      const validated = vacationSchema.parse(draft)
      validateDateRange(validated.startDate, validated.endDate)
      onSave(validated)
    } catch (error) {
      onMessage(error.message || "Revisa los datos de vacaciones.", "error")
      return
    }
    setDraft(emptyVacation)
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Vacaciones</p>
        <h1 className="font-poppins text-3xl font-semibold text-[var(--color-ink)]">
          Descansos y avisos
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[var(--color-line)] bg-white/85 p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)] sm:col-span-2">
            Nombre
            <input
              value={draft.label}
              onChange={(event) => updateField("label", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Inicio
            <input
              type="date"
              value={draft.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Fin
            <input
              type="date"
              value={draft.endDate}
              onChange={(event) => updateField("endDate", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[30, 7, 1].map((days) => (
            <label
              key={days}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-white px-3 py-2 text-sm font-semibold text-[var(--color-ink)]"
            >
              <input
                type="checkbox"
                checked={draft.reminders.includes(days)}
                onChange={() => toggleReminder(days)}
                className="size-4 accent-[var(--color-rose)]"
              />
              {days} día{days === 1 ? "" : "s"}
            </label>
          ))}
        </div>

        <label className="mt-4 grid gap-1 text-sm font-medium text-[var(--color-ink)]">
          Nota
          <textarea
            value={draft.notes}
            onChange={(event) => updateField("notes", event.target.value)}
            rows="3"
            className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 outline-none focus:border-[var(--color-rose)]"
          />
        </label>

        <button
          type="submit"
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"
        >
          {draft.id ? <Pencil className="size-4" /> : <Plus className="size-4" />}
          {draft.id ? "Guardar cambios" : "Registrar"}
        </button>
        {draft.id ? <button type="button" onClick={() => setDraft(emptyVacation)} className="mt-2 inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--color-line)] px-3 text-sm font-semibold text-[var(--color-ink)]"><X className="size-4" />Cancelar edición</button> : null}
      </form>

      <div className="grid gap-3">
        {sortedVacations.length ? (
          sortedVacations.map((vacation) => (
            <article
              key={vacation.id}
              className="rounded-lg border border-[var(--color-line)] bg-white/80 p-4 shadow-sm"
            >
              {(() => {
                const stats = getVacationStats(vacation)
                return (
                  <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
                    <Plane className="size-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--color-ink)]">{vacation.label}</h2>
                    <p className="mt-1 text-sm font-semibold capitalize text-[var(--color-primary)]">
                      {formatMonthName(vacation.startDate)}
                      {stats.status === "upcoming"
                        ? ` · Faltan ${stats.daysUntilStart} días`
                        : stats.status === "active"
                          ? ` · Quedan ${stats.daysRemaining} días`
                          : " · Finalizadas"}
                    </p>
                    <p className="text-sm text-[var(--color-muted)]">
                      {formatFullDate(vacation.startDate)} - {formatFullDate(vacation.endDate)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--color-rose)]">{stats.statusLabel}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setDraft({ ...vacation, reminders: vacation.reminders || [] })} className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-primary)]" title="Editar vacaciones"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => onDelete(vacation.id)} className="grid size-9 shrink-0 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-700" title="Eliminar"><Trash2 className="size-4" /></button>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[var(--color-ivory)] p-3">
                  <p className="text-xs font-medium text-[var(--color-muted)]">Días calendario</p>
                  <p className="text-lg font-semibold text-[var(--color-ink)]">
                    {stats.calendarDays}
                  </p>
                </div>
                <div className="rounded-lg bg-[var(--color-ivory)] p-3">
                  <p className="text-xs font-medium text-[var(--color-muted)]">Días hábiles</p>
                  <p className="text-lg font-semibold text-[var(--color-ink)]">
                    {stats.businessDays}
                  </p>
                </div>
              </div>
                  </>
                )
              })()}
            </article>
          ))
        ) : (
          <div className="rounded-lg border border-dashed border-[var(--color-line)] bg-white/70 p-6 text-center text-sm text-[var(--color-muted)]">
            No hay vacaciones registradas.
          </div>
        )}
      </div>
    </section>
  )
}
