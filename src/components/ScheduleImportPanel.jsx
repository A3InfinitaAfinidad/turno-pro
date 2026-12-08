import { AlertTriangle, CheckCircle2, ClipboardPaste, FileText, LoaderCircle, Upload, X } from "lucide-react"
import { useMemo, useState } from "react"
import { validateImportFile } from "../services/importService"
import { parseScheduleText, readScheduleFileLocally } from "../services/localScheduleReader"
import { normalizeExtractedPeriod, rangesOverlap } from "../services/scheduleImportFormat"

export function ScheduleImportPanel({ open, onClose, existingBlocks, onConfirm }) {
  const [file, setFile] = useState(null)
  const [periods, setPeriods] = useState([])
  const [stage, setStage] = useState("select")
  const [error, setError] = useState("")
  const [progress, setProgress] = useState({ current: 0, total: 1, label: "Preparando lector local" })
  const [inputMode, setInputMode] = useState("file")
  const [rawText, setRawText] = useState("")
  const [textYear, setTextYear] = useState("")

  const conflicts = useMemo(
    () => periods.map((period) => existingBlocks.some((existing) => rangesOverlap(period, existing))),
    [existingBlocks, periods],
  )

  if (!open) return null

  const reset = () => {
    setFile(null)
    setPeriods([])
    setStage("select")
    setError("")
    setProgress({ current: 0, total: 1, label: "Preparando lector local" })
    setInputMode("file")
    setRawText("")
    setTextYear("")
    onClose()
  }

  const handleFile = (event) => {
    const selected = event.target.files?.[0]
    event.target.value = ""
    try {
      setFile(validateImportFile(selected))
      setTextYear(selected.name.match(/\b(20\d{2})\b/)?.[1] || "")
      setError("")
    } catch (validationError) {
      setFile(null)
      setError(validationError.message)
    }
  }

  const handleProcess = async () => {
    if (inputMode === "file" && !file) return
    if (inputMode === "text" && !rawText.trim()) return
    setStage("processing")
    setError("")
    try {
      const result = inputMode === "text"
        ? { periods: parseScheduleText(rawText, `Horario ${textYear}`) }
        : await readScheduleFileLocally(file, setProgress)
      if (!result.periods.length) {
        if (inputMode === "file") {
          setRawText(result.text || "")
          setInputMode("text")
          setStage("select")
          setError("El OCR no pudo estructurar este horario manuscrito. Revisa y corrige el texto detectado, o escríbelo manualmente, y vuelve a pulsar Leer mi horario.")
          return
        }
        throw new Error(inputMode === "text"
          ? "No encontré rangos. Usa un formato como: 4 enero al 17 enero, 3:30 pm - 11:00 pm. Incluye el año arriba."
          : "No encontré rangos de fechas en el archivo. Prueba con una foto frontal y nítida o pega el texto del horario.")
      }
      setPeriods((result.periods || []).map(normalizeExtractedPeriod))
      setStage("review")
    } catch (processError) {
      setError(processError.message || "No se pudo leer el horario.")
      setStage("select")
    }
  }

  const updatePeriod = (index, changes) => {
    setPeriods((current) => current.map((period, periodIndex) => periodIndex === index ? { ...period, ...changes } : period))
  }

  const updateSaturday = (index, changes) => {
    setPeriods((current) => current.map((period, periodIndex) => periodIndex === index ? { ...period, saturday: { ...period.saturday, ...changes } } : period))
  }

  const updateSunday = (index, mode) => {
    setPeriods((current) => current.map((period, periodIndex) => periodIndex === index ? { ...period, sunday: { ...period.sunday, mode } } : period))
  }

  const confirmImport = async () => {
    const validPeriods = periods.filter((period) => period.startDate && period.endDate)
    if (!validPeriods.length) {
      setError("Agrega fechas válidas a por lo menos un período antes de confirmar.")
      return
    }
    onConfirm(validPeriods)
    reset()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="schedule-import-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--color-rose)]">Importar horario</p>
            <h2 id="schedule-import-title" className="mt-1 font-poppins text-2xl font-semibold text-[var(--color-ink)]">Revisión obligatoria</h2>
          </div>
          <button type="button" onClick={reset} title="Cerrar" className="grid size-10 place-items-center rounded-lg border border-[var(--color-line)] text-[var(--color-muted)]"><X className="size-5" /></button>
        </div>

        {stage === "select" ? (
          <div className="mt-6 grid gap-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[var(--color-ivory)] p-1">
              <button type="button" onClick={() => { setInputMode("file"); setError("") }} className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold ${inputMode === "file" ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-muted)]"}`}><Upload className="size-4" />Archivo</button>
              <button type="button" onClick={() => { setInputMode("text"); setError("") }} className={`inline-flex h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold ${inputMode === "text" ? "bg-white text-[var(--color-ink)] shadow-sm" : "text-[var(--color-muted)]"}`}><ClipboardPaste className="size-4" />Pegar texto</button>
            </div>
            {inputMode === "file" ? <>
              <label className="grid min-h-36 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-[var(--color-line)] bg-[var(--color-ivory)] p-6 text-center">
                <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={handleFile} className="sr-only" />
                <Upload className="size-8 text-[var(--color-rose)]" />
                <span className="mt-2 text-sm font-semibold text-[var(--color-ink)]">Selecciona un PDF o imagen</span>
                <span className="text-xs text-[var(--color-muted)]">PDF, JPG, PNG, WEBP o HEIC · máximo 10 MB</span>
              </label>
              {file ? <div className="flex items-center gap-3 rounded-lg border border-[var(--color-line)] p-3"><FileText className="size-5 text-[var(--color-rose)]" /><span className="min-w-0 flex-1 truncate text-sm font-medium">{file.name}</span><span className="text-xs text-[var(--color-muted)]">{Math.ceil(file.size / 1024)} KB</span></div> : null}
              <p className="text-xs text-[var(--color-muted)]">Para una foto: toma el horario de frente, completo, con buena luz y sin reflejos. No recortes las fechas ni las horas.</p>
            </> : <>
              <label className="grid gap-1 text-sm font-semibold text-[var(--color-ink)]">Año del horario<input type="number" min="2000" max="2100" value={textYear} onChange={(event) => setTextYear(event.target.value)} placeholder="Ej. 2027" className="h-11 rounded-lg border border-[var(--color-line)] px-3 text-sm font-normal" /></label>
              <label className="grid gap-1 text-sm font-semibold text-[var(--color-ink)]">Texto del horario<textarea value={rawText} onChange={(event) => setRawText(event.target.value)} placeholder="Ejemplo: 4 enero al 17 enero, 3:30 pm - 11:00 pm. Sábado 4:30 pm - 12:00 am" rows="8" className="rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm font-normal" /></label>
              <p className="text-xs text-[var(--color-muted)]">Puedes copiar la tabla del PDF o escribir cada período. Usa fechas completas y horarios claros; todo quedará editable en la revisión.</p>
            </>}
            <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
              <strong>Lectura local gratuita.</strong> El archivo o texto se procesa en este navegador y nada se guarda en tu agenda hasta que confirmes.
            </div>
            <div className="sticky bottom-0 -mx-1 bg-white/95 px-1 pb-1 pt-3 backdrop-blur-sm">
              <button type="button" disabled={inputMode === "file" ? !file : !rawText.trim() || !textYear} onClick={handleProcess} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white disabled:opacity-50">Leer y revisar horario</button>
            </div>
          </div>
        ) : null}

        {stage === "processing" ? <div className="grid place-items-center gap-3 py-16 text-center"><LoaderCircle className="size-9 animate-spin text-[var(--color-rose)]" /><p className="font-semibold text-[var(--color-ink)]">Leyendo tu horario localmente</p><p className="text-sm text-[var(--color-muted)]">{progress.label}. Tu archivo permanece en este navegador.</p></div> : null}

        {stage === "review" ? (
          <div className="mt-5 grid gap-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Revisa fechas y horas. Los campos incompletos quedan como pendientes y los conflictos con períodos existentes están marcados.</div>
            {periods.map((period, index) => (
              <article key={`${period.name}-${index}`} className="rounded-xl border border-[var(--color-line)] p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2"><FileText className="size-5 text-[var(--color-rose)]" /><h3 className="font-semibold text-[var(--color-ink)]">{period.name || `Período ${index + 1}`}</h3></div>
                  {conflicts[index] ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700"><AlertTriangle className="size-4" /> Conflicto</span> : null}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Nombre<input value={period.name} onChange={(event) => updatePeriod(index, { name: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Estado<select value={period.status} onChange={(event) => updatePeriod(index, { status: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]"><option value="confirmed">Confirmado</option><option value="pending">Por confirmar</option></select></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Inicio<input type="date" value={period.startDate} onChange={(event) => updatePeriod(index, { startDate: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Fin<input type="date" value={period.endDate} onChange={(event) => updatePeriod(index, { endDate: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Entrada L-V<input type="time" value={period.weekdayStart} onChange={(event) => updatePeriod(index, { weekdayStart: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Salida L-V<input type="time" value={period.weekdayEnd} onChange={(event) => updatePeriod(index, { weekdayEnd: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Sábado<select value={period.saturday.mode} onChange={(event) => updateSaturday(index, { mode: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]"><option value="worked">Trabajado</option><option value="free">Libre</option><option value="pending">Por confirmar</option></select></label>
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Domingo<select value={period.sunday.mode} onChange={(event) => updateSunday(index, event.target.value)} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]"><option value="free">Libre</option><option value="worked">Trabajado</option></select></label>
                  {period.saturday.mode === "worked" ? <><label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Entrada sábado<input type="time" value={period.saturday.start} onChange={(event) => updateSaturday(index, { start: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label><label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)]">Salida sábado<input type="time" value={period.saturday.end} onChange={(event) => updateSaturday(index, { end: event.target.value })} className="h-10 rounded-lg border border-[var(--color-line)] px-3 text-sm text-[var(--color-ink)]" /></label></> : null}
                  <label className="grid gap-1 text-xs font-semibold text-[var(--color-muted)] sm:col-span-2">Notas<textarea value={period.notes} onChange={(event) => updatePeriod(index, { notes: event.target.value })} rows="2" className="rounded-lg border border-[var(--color-line)] px-3 py-2 text-sm text-[var(--color-ink)]" /></label>
                </div>
              </article>
            ))}
            <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 bg-white/95 px-1 pb-1 pt-3 backdrop-blur-sm">
              <button type="button" onClick={reset} className="inline-flex h-11 items-center rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">Descartar</button>
              <button type="button" onClick={confirmImport} className="inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white"><CheckCircle2 className="size-4" />Guardar horarios en mi agenda</button>
            </div>
          </div>
        ) : null}

        {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      </section>
    </div>
  )
}
