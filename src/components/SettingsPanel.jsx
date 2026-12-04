import { Download, LogOut, Settings, Upload } from "lucide-react"
import { useState } from "react"
import { signOut } from "../services/authService"

const exportableKeys = [
  "appDataVersion",
  "profile",
  "shiftBlocks",
  "vacations",
  "freeSaturdayPlan",
  "freeSaturdays",
  "personalReminders",
  "notificationSettings",
]

export function SettingsPanel({ data, storageMode, onImport, onUpdateFreeSaturdayPlan }) {
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")

  const handleExport = () => {
    const exportData = exportableKeys.reduce((result, key) => {
      result[key] = data[key]
      return result
    }, {})
    const payload = {
      app: "TurnoPro",
      exportedAt: new Date().toISOString(),
      storageMode,
      data: exportData,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `turnopro-respaldo-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    try {
      const parsed = JSON.parse(await file.text())
      onImport(parsed)
      setError("")
      setStatus("Respaldo importado. Revisa tus datos antes de continuar.")
    } catch (importError) {
      setStatus("")
      setError(importError.message || "El archivo no tiene un formato válido.")
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Configuración</p>
        <h1 className="font-poppins text-3xl font-semibold text-[var(--color-ink)]">Tus datos</h1>
      </div>

      <article className="rounded-lg border border-[var(--color-line)] bg-white/85 p-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--color-rose)]/10 text-[var(--color-rose)]">
            <Settings className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold text-[var(--color-ink)]">Respaldo de TurnoPro</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">Descarga o restaura tus períodos, vacaciones, recordatorios y preferencias.</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={handleExport} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white">
            <Download className="size-4" />
            Exportar mis datos
          </button>
          <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">
            <Upload className="size-4" />
            Importar respaldo JSON
            <input type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
          </label>
        </div>

        <p className="mt-3 text-xs text-[var(--color-muted)]">Almacenamiento actual: {storageMode === "supabase" ? "Supabase" : "este dispositivo"}.</p>
        {status ? <p role="status" className="mt-3 text-sm text-emerald-700">{status}</p> : null}
        {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}

        {storageMode === "supabase" ? (
          <button type="button" onClick={() => signOut()} className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-semibold text-red-700">
            <LogOut className="size-4" />
            Cerrar sesión
          </button>
        ) : null}
      </article>

      <article className="rounded-lg border border-[var(--color-line)] bg-white/85 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-semibold text-[var(--color-ink)]">Sábado libre</h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">Define cada cuántos meses suele otorgarse. TurnoPro mostrará la siguiente fecha como estimada hasta que la confirmes.</p>
        <label className="mt-4 grid max-w-xs gap-1 text-sm font-medium text-[var(--color-ink)]">
          Intervalo en meses
          <input type="number" min="1" max="12" value={data.freeSaturdayPlan?.monthsInterval || 3} onChange={(event) => onUpdateFreeSaturdayPlan?.({ monthsInterval: Number(event.target.value) || 3 })} className="h-11 rounded-lg border border-[var(--color-line)] bg-white px-3 outline-none focus:border-[var(--color-rose)]" />
        </label>
        <p className="mt-3 text-xs text-[var(--color-muted)]">Las fechas proyectadas siempre se identifican como “Estimado”.</p>
      </article>
    </section>
  )
}
