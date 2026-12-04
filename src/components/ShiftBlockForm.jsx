import { FileUp, Plus, Save, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { getWeeklyRestDays, sortBlocks } from "../utils/schedule"
import { formatLongDate } from "../utils/date"
import { validateShiftBlock } from "../schemas/appSchemas"

const formatCompensationDate = (date) => {
  const label = formatLongDate(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

const formatRestDays = (block) => getWeeklyRestDays(block).map((week) => (
  `Semana ${week.number}: ${week.dates.map((item) => formatCompensationDate(item.date)).join(" + ")}`
))

const createDraft = (number) => ({
  id: "",
  name: `Período ${number}`,
  status: "confirmed",
  startDate: "",
  endDate: "",
  weekdayStart: "08:00",
  weekdayEnd: "17:00",
  saturday: { mode: "worked", start: "07:00", end: "13:30" },
  sunday: { mode: "free" },
  compensationDates: [],
  notes: "",
})

const normalizeBlock = (block) => ({ ...block, compensationDates: block.compensationDates || [] })

export function ShiftBlockForm({ blocks, onSave, onDelete, onImportSchedule, onMessage = () => {} }) {
  const sortedBlocks = useMemo(() => sortBlocks(blocks), [blocks])
  const [selectedId, setSelectedId] = useState(sortedBlocks[0]?.id || "new")
  const [newCompensationDate, setNewCompensationDate] = useState("")
  const [draft, setDraft] = useState(() =>
    sortedBlocks[0] ? normalizeBlock(sortedBlocks[0]) : createDraft(sortedBlocks.length + 1),
  )

  const selectBlock = (blockId) => {
    setSelectedId(blockId)

    if (blockId === "new") {
      setDraft(createDraft(sortedBlocks.length + 1))
      setNewCompensationDate("")
      return
    }

    const selectedBlock = sortedBlocks.find((block) => block.id === blockId)
    if (selectedBlock) {
      setDraft(normalizeBlock(selectedBlock))
      setNewCompensationDate("")
    }
  }

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const updateNestedField = (group, field, value) => {
    setDraft((current) => ({
      ...current,
      [group]: { ...current[group], [field]: value },
    }))
  }

  const addCompensationDate = () => {
    if (!newCompensationDate || draft.compensationDates.includes(newCompensationDate)) return
    setDraft((current) => ({
      ...current,
      compensationDates: [...current.compensationDates, newCompensationDate].sort(),
    }))
    setNewCompensationDate("")
  }

  const removeCompensationDate = (date) => {
    setDraft((current) => ({
      ...current,
      compensationDates: current.compensationDates.filter((item) => item !== date),
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    try {
      onSave(validateShiftBlock(draft))
    } catch (error) {
      onMessage(error.message || "Revisa los datos del período.", "error")
      return
    }
    setSelectedId(draft.id || "new")
  }

  const isSaturdayTimeDisabled =
    draft.status === "pending" ||
    draft.saturday.mode === "free" ||
    draft.saturday.mode === "pending"

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--color-rose)]">Períodos</p>
          <h1 className="font-poppins text-3xl font-semibold text-[var(--color-ink)]">
            Registrar y editar
          </h1>
        </div>
        <button type="button" onClick={onImportSchedule} className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">
          <FileUp className="size-4" />
          Importar horario
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[var(--color-line)] bg-white/85 p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Período
            <select
              value={selectedId}
              onChange={(event) => selectBlock(event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 text-sm outline-none focus:border-[var(--color-rose)]"
            >
              {sortedBlocks.map((block) => (
                <option key={block.id} value={block.id}>
                  {block.name}
                </option>
              ))}
              <option value="new">Nuevo período</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => selectBlock("new")}
            className="inline-flex h-11 items-center justify-center gap-2 self-end rounded-lg bg-[var(--color-ink)] px-4 text-sm font-semibold text-white"
          >
            <Plus className="size-4" />
            Nuevo
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Nombre
            <input
              value={draft.name}
              onChange={(event) => updateField("name", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Estado
            <select
              value={draft.status || "confirmed"}
              onChange={(event) => updateField("status", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            >
              <option value="confirmed">Confirmado</option>
              <option value="pending">Por confirmar</option>
            </select>
          </label>
          <div className="grid gap-2 text-sm font-medium text-[var(--color-ink)] sm:col-span-2">
            <span>Días libres compensatorios</span>
            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                value={newCompensationDate}
                onChange={(event) => setNewCompensationDate(event.target.value)}
                className="h-11 min-w-0 flex-1 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
              />
              <button type="button" onClick={addCompensationDate} disabled={!newCompensationDate} className="inline-flex h-11 items-center justify-center rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)] disabled:opacity-50">Agregar día</button>
            </div>
            {draft.compensationDates.length ? <div className="flex flex-wrap gap-2">{draft.compensationDates.map((date) => <button key={date} type="button" onClick={() => removeCompensationDate(date)} title="Quitar día compensatorio" className="rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">{formatCompensationDate(date)} ×</button>)}</div> : <span className="text-xs font-normal text-[var(--color-muted)]">Se muestran como días libres en el calendario.</span>}
            {draft.sunday.mode === "worked" ? <div className="rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 p-3 text-sm text-[var(--color-ink)]"><strong>Descansos de este período:</strong><div className="mt-2 grid gap-1">{formatRestDays(draft).map((line) => <span key={line}>{line}</span>)}</div></div> : null}
          </div>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Fecha inicio
            <input
              type="date"
              value={draft.startDate}
              onChange={(event) => updateField("startDate", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Fecha fin
            <input
              type="date"
              value={draft.endDate}
              onChange={(event) => updateField("endDate", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Entrada L-V
            <input
              type="time"
              value={draft.weekdayStart}
              onChange={(event) => updateField("weekdayStart", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Salida L-V
            <input
              type="time"
              value={draft.weekdayEnd}
              onChange={(event) => updateField("weekdayEnd", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Sábado
            <select
              value={draft.saturday.mode}
              onChange={(event) => updateNestedField("saturday", "mode", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            >
              <option value="worked">Trabajado</option>
              <option value="free">Libre</option>
              <option value="pending">Por confirmar</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Domingo
            <select
              value={draft.sunday.mode}
              onChange={(event) => {
                const mode = event.target.value
                updateNestedField("sunday", "mode", mode)
                if (mode === "worked") {
                  setDraft((current) => ({
                    ...current,
                    saturday: { ...current.saturday, mode: "free", start: "", end: "" },
                  }))
                }
              }}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            >
              <option value="free">Libre</option>
              <option value="worked">Trabajado</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Entrada sábado
            <input
              type="time"
              value={draft.saturday.start}
              disabled={isSaturdayTimeDisabled}
              onChange={(event) => updateNestedField("saturday", "start", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)] disabled:bg-stone-100"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Salida sábado
            <input
              type="time"
              value={draft.saturday.end}
              disabled={isSaturdayTimeDisabled}
              onChange={(event) => updateNestedField("saturday", "end", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)] disabled:bg-stone-100"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)] sm:col-span-2">
            Observaciones
            <textarea
              value={draft.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              rows="3"
              className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"
          >
            <Save className="size-4" />
            Guardar
          </button>
          {draft.id ? (
            <button
              type="button"
              onClick={() => {
                onDelete(draft.id)
                selectBlock("new")
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border-[var(--color-warning)]/20 bg-[var(--color-warning)]/10 px-4 text-sm font-semibold text-[var(--color-warning)]"
            >
              <Trash2 className="size-4" />
              Eliminar
            </button>
          ) : null}
        </div>
      </form>
    </section>
  )
}
