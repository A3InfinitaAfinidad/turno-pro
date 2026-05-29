import { ChevronLeft, ChevronRight } from "lucide-react"
import clsx from "clsx"
import { useMemo, useState } from "react"
import { addMonthsFromDate, buildMonthDays, formatMonthTitle, parseDate } from "../utils/date"
import { getDayStatus, getFocusBlock } from "../utils/schedule"

const weekDays = ["L", "M", "X", "J", "V", "S", "D"]

const statusClasses = {
  empty: "border-stone-100 bg-white/45 text-stone-400",
  weekday: "border-rose-200 bg-rose-50 text-rose-900",
  "saturday-worked": "border-amber-200 bg-amber-50 text-amber-900",
  "saturday-free": "border-emerald-200 bg-emerald-50 text-emerald-900",
  "sunday-worked": "border-purple-200 bg-purple-50 text-purple-900",
  "sunday-free": "border-teal-200 bg-teal-50 text-teal-900",
  compensatory: "border-sky-200 bg-sky-50 text-sky-900",
}

const shortLabels = {
  empty: "",
  weekday: "L-V",
  "saturday-worked": "Sáb",
  "saturday-free": "Libre",
  "sunday-worked": "Dom",
  "sunday-free": "Libre",
  compensatory: "Comp",
}

const legend = [
  ["weekday", "Turno L-V"],
  ["saturday-worked", "Sábado trabajado"],
  ["saturday-free", "Sábado libre"],
  ["sunday-worked", "Domingo trabajado"],
  ["compensatory", "Compensatorio"],
]

export function CalendarMonth({ blocks }) {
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
          <h1 className="font-serif text-3xl font-semibold capitalize text-[var(--color-ink)]">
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
            const status = getDayStatus(day.date, blocks)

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
