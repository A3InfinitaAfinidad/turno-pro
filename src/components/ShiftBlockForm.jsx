import { Plus, Save, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { sortBlocks } from "../utils/schedule"

const createDraft = (number) => ({
  id: "",
  name: `Bloque ${number}`,
  startDate: "",
  endDate: "",
  weekdayStart: "08:00",
  weekdayEnd: "17:00",
  saturday: { mode: "worked", start: "07:00", end: "13:30" },
  sunday: { mode: "free" },
  compensationDate: "",
  notes: "",
})

const normalizeBlock = (block) => ({
  ...block,
  compensationDate: block.compensationDates?.[0] || "",
})

export function ShiftBlockForm({ blocks, onSave, onDelete }) {
  const sortedBlocks = useMemo(() => sortBlocks(blocks), [blocks])
  const [selectedId, setSelectedId] = useState(sortedBlocks[0]?.id || "new")
  const [draft, setDraft] = useState(() =>
    sortedBlocks[0] ? normalizeBlock(sortedBlocks[0]) : createDraft(sortedBlocks.length + 1),
  )

  const selectBlock = (blockId) => {
    setSelectedId(blockId)

    if (blockId === "new") {
      setDraft(createDraft(sortedBlocks.length + 1))
      return
    }

    const selectedBlock = sortedBlocks.find((block) => block.id === blockId)
    if (selectedBlock) {
      setDraft(normalizeBlock(selectedBlock))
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

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!draft.startDate || !draft.endDate) {
      window.alert("Agrega fecha de inicio y fecha de fin.")
      return
    }

    if (draft.startDate > draft.endDate) {
      window.alert("La fecha de inicio no puede ser posterior a la fecha de fin.")
      return
    }

    const { compensationDate, ...payload } = draft
    onSave({
      ...payload,
      compensationDates: compensationDate ? [compensationDate] : [],
    })
    setSelectedId(payload.id || "new")
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Bloques de turno</p>
        <h1 className="font-serif text-3xl font-semibold text-[var(--color-ink)]">
          Registrar y editar
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-[var(--color-line)] bg-white/85 p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Bloque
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
              <option value="new">Nuevo bloque</option>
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
            Día compensatorio
            <input
              type="date"
              value={draft.compensationDate}
              onChange={(event) => updateField("compensationDate", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]"
            />
          </label>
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
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Domingo
            <select
              value={draft.sunday.mode}
              onChange={(event) => updateNestedField("sunday", "mode", event.target.value)}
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
              disabled={draft.saturday.mode === "free"}
              onChange={(event) => updateNestedField("saturday", "start", event.target.value)}
              className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)] disabled:bg-stone-100"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium text-[var(--color-ink)]">
            Salida sábado
            <input
              type="time"
              value={draft.saturday.end}
              disabled={draft.saturday.mode === "free"}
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
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700"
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
