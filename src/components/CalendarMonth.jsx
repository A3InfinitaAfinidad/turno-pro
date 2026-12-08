import { ChevronLeft, ChevronRight } from "lucide-react"
import clsx from "clsx"
import { useMemo, useState } from "react"
import { addMonthsFromDate, buildMonthDays, formatMonthTitle, parseDate } from "../utils/date"
import { getDayStatus, getFocusBlock } from "../utils/schedule"

const weekDays = ["L", "M", "X", "J", "V", "S", "D"]

const statusClasses = {
  empty: "border-[var(--color-line)] bg-white/45 text-[var(--color-muted)]",
  pending: "border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]",
  weekday: "border-[var(--color-rose)]/20 bg-[var(--color-rose)]/10 text-[var(--color-rose)]",
  "saturday-worked": "border-[var(--color-warning)]/20 bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "saturday-free": "border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
  "sunday-worked": "border-[var(--color-warning)]/30 bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "sunday-free": "border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
  compensatory: "border-emerald-400/40 bg-emerald-50 text-emerald-700",
  vacation: "border-[var(--color-warning)]/20 bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
}

const shortLabels = {
  empty: "",
  pending: "Pend",
  weekday: "L-V",
  "saturday-worked": "Sáb",
  "saturday-free": "Libre",
  "sunday-worked": "Dom",
  "sunday-free": "Libre",
  compensatory: "Descanso",
  vacation: "Vac",
}

const legend = [
  ["weekday", "Turno L-V"],
  ["pending", "Por confirmar"],
  ["saturday-worked", "Sábado trabajado"],
  ["saturday-free", "Sábado libre"],
  ["sunday-worked", "Domingo trabajado"],
  ["vacation", "Vacaciones"],
  ["compensatory", "Día libre compensatorio"],
]

export function CalendarMonth({ blocks, vacations, freeSaturdayPlan }) {
  const focusBlock = useMemo(() => getFocusBlock(blocks), [blocks])
  const [monthDate, setMonthDate] = useState(() =>
    focusBlock ? parseDate(focusBlock.startDate) : new Date(),
  )
  const monthDays = useMemo(() => buildMonthDays(monthDate), [monthDate])

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--color-rose)]">Calendario</p>
          <h1 className="font-poppins text-3xl font-semibold capitalize text-[var(--color-ink)]">
            {formatMonthTitle(monthDate)}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMonthDate((current) => addMonthsFromDate(current, -1))}
            className="grid size-10 place-items-center rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-ink)] shadow-sm"
            title="Mes anterior"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setMonthDate((current) => addMonthsFromDate(current, 1))}
            className="grid size-10 place-items-center rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-ink)] shadow-sm"
            title="Mes siguiente"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--color-line)] bg-white/80 p-3 shadow-[var(--shadow-soft)]">
        <div className="grid grid-cols-7 gap-1 pb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="grid h-8 place-items-center text-xs font-bold text-[var(--color-muted)]"
            >
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {monthDays.map((day) => {
            const status = getDayStatus(day.date, blocks, vacations, freeSaturdayPlan)

            return (
              <div
                key={day.key}
                title={`${day.key}: ${status.detail || status.label}`}
                className={clsx(
                  "min-h-[72px] rounded-lg border p-2 transition",
                  statusClasses[status.type],
                  !day.isCurrentMonth && "opacity-35",
                  day.isToday && "ring-2 ring-[var(--color-ink)] ring-offset-2",
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-semibold">{day.date.getDate()}</span>
                  {status.block ? (
                    <span className="truncate text-[10px] font-bold">{status.block.name}</span>
                  ) : status.vacation ? (
                    <span className="truncate text-[10px] font-bold">Agosto</span>
                  ) : null}
                </div>
                {shortLabels[status.type] ? (
                  <p className="mt-2 truncate text-[11px] font-semibold">
                    {shortLabels[status.type]}
                  </p>
                ) : null}
                {status.detail ? (
                  <p className="mt-1 truncate text-[10px] opacity-80">{status.detail}</p>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {legend.map(([type, label]) => (
          <span
            key={type}
            className={clsx(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              statusClasses[type],
            )}
          >
            {label}
          </span>
        ))}
      </div>
    </section>
  )
}
