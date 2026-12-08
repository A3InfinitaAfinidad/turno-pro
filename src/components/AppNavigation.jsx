import { Bell, Briefcase, CalendarDays, CheckCircle, Home, Mail, Plane, Settings } from "lucide-react"
import clsx from "clsx"

const items = [
  { id: "inicio", label: "Inicio", icon: Home },
  { id: "calendario", label: "Calendario", icon: CalendarDays },
  { id: "bloques", label: "Períodos", icon: Briefcase },
  { id: "vacaciones", label: "Vacaciones", icon: Plane },
  { id: "personal", label: "Personal", icon: CheckCircle },
  { id: "correo", label: "Correo", icon: Mail, fallbackIcon: Bell },
  { id: "configuracion", label: "Configuración", icon: Settings },
]

export function AppNavigation({ activeSection, onChange }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-line)] bg-white/95 px-2 py-2 shadow-[0_-12px_35px_rgba(4,118,217,0.10)] backdrop-blur md:sticky md:top-0 md:mx-auto md:mb-3 md:mt-1 md:max-w-5xl md:rounded-lg md:border md:px-3 md:shadow-sm">
      <div className="mx-auto grid max-w-5xl grid-cols-7 gap-1">
        {items.map((item) => {
          const Icon = item.icon || item.fallbackIcon
          const isActive = activeSection === item.id

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={clsx(
                "flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-medium transition sm:text-xs md:min-h-11 md:flex-row md:gap-2 md:px-3",
                isActive
                  ? "bg-[var(--color-ink)] text-white"
                  : "text-[var(--color-muted)] hover:bg-[var(--color-ivory)] hover:text-[var(--color-ink)]",
              )}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              title={item.label}
            >
              <Icon className="size-4 shrink-0" />
              <span className="hidden truncate md:inline">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
