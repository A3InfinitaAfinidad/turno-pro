import { CheckCircle2, X } from "lucide-react"

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="fixed inset-x-4 bottom-20 z-50 grid justify-items-end gap-2 md:inset-x-auto md:right-6 md:w-96" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} role={toast.kind === "error" ? "alert" : "status"} className="flex w-full items-center gap-3 rounded-lg border border-[var(--color-line)] bg-white p-3 text-sm text-[var(--color-ink)] shadow-xl">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
          <span className="min-w-0 flex-1">{toast.message}</span>
          {toast.action ? <button type="button" onClick={() => { toast.action(); onDismiss(toast.id) }} className="shrink-0 font-semibold text-[var(--color-primary)]">{toast.actionLabel || "Deshacer"}</button> : null}
          <button type="button" onClick={() => onDismiss(toast.id)} title="Cerrar aviso" className="grid size-7 shrink-0 place-items-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-ivory)]"><X className="size-4" /></button>
        </div>
      ))}
    </div>
  )
}
