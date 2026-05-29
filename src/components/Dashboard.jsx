import { Briefcase, CalendarDays, Clock, Coffee, Mail, Plane } from "lucide-react"
import clsx from "clsx"
import { useMemo } from "react"
import { useCountdown } from "../hooks/useCountdown"
import { businessDaysUntil, daysUntil, formatDateRange, formatLongDate } from "../utils/date"
import {
  findActiveBlock,
  findUpcomingBlock,
  getBlockPeriod,
  getDayStatus,
  getFocusBlock,
  getNextChange,
  getSaturdaySchedule,
  getSundaySchedule,
  getTodayCopy,
  getWeekdaySchedule,
  statusTone,
} from "../utils/schedule"

function Metric({ icon: Icon, label, value, tone = "text-[var(--color-ink)]" }) {
  return (
    <div className="rounded-lg border border-[var(--color-line)] bg-white/80 p-3 shadow-sm">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[var(--color-muted)]">
        <Icon className="size-4" />
        {label}
      </div>
      <p className={clsx("text-xl font-semibold leading-tight", tone)}>{value}</p>
    </div>
  )
}

export function Dashboard({ blocks, vacations, notificationSettings }) {
  const activeBlock = useMemo(() => findActiveBlock(blocks), [blocks])
  const upcomingBlock = useMemo(() => findUpcomingBlock(blocks), [blocks])
  const focusBlock = useMemo(() => getFocusBlock(blocks), [blocks])
  const todayStatus = useMemo(() => getDayStatus(new Date(), blocks), [blocks])
  const todayCopy = getTodayCopy(todayStatus)
  const nextChange = useMemo(() => getNextChange(blocks), [blocks])
  const countdown = useCountdown(nextChange.targetDate)

  const nextVacation = useMemo(
    () =>
      [...vacations]
        .filter((vacation) => daysUntil(vacation.startDate) >= 0)
        .sort((left, right) => left.startDate.localeCompare(right.startDate))[0],
    [vacations],
  )

  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-lg border border-[var(--color-line)] bg-[var(--color-shell)] shadow-[var(--shadow-soft)]">
        <div className="grid gap-0 md:grid-cols-[1.2fr_0.8fr]">
          <div className="p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span
                className={clsx(
                  "rounded-full border px-3 py-1 text-xs font-semibold",
                  statusTone[todayStatus.type],
                )}
              >
                {todayStatus.label}
              </span>
              <span className="rounded-full border border-[var(--color-line)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-muted)]">
                {formatLongDate(new Date())}
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-3xl font-semibold leading-tight text-[var(--color-ink)] sm:text-4xl">
              {todayCopy.title}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[var(--color-muted)] sm:text-base">
              {todayCopy.subtitle}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              <Metric icon={Clock} label="Días" value={countdown.days} />
              <Metric icon={Clock} label="Horas" value={countdown.hours} />
              <Metric icon={Clock} label="Min" value={countdown.minutes} />
            </div>

            <div className="mt-4 rounded-lg border border-[var(--color-line)] bg-white/75 p-4">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 shrink-0 text-[var(--color-rose)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)]">
                    {nextChange.label}
                  </p>
                  <p className="text-sm text-[var(--color-muted)]">
                    {nextChange.block
                      ? `${nextChange.block.name} · ${getBlockPeriod(nextChange.block)}`
                      : "Agrega un nuevo bloque para activar el countdown."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--color-line)] bg-[#f7ede5] p-5 md:border-l md:border-t-0">
            <div className="rounded-lg bg-white/65 p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-clay)]">
                    Horario vigente
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
                    {focusBlock?.name || "Sin bloque"}
                  </p>
                </div>
                <Briefcase className="size-7 text-[var(--color-rose)]" />
              </div>

              {focusBlock ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line)] pb-3">
                    <span className="text-sm text-[var(--color-muted)]">Periodo</span>
                    <span className="text-right text-sm font-semibold text-[var(--color-ink)]">
                      {formatDateRange(focusBlock.startDate, focusBlock.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line)] pb-3">
                    <span className="text-sm text-[var(--color-muted)]">Lunes a viernes</span>
                    <span className="text-right text-sm font-semibold text-[var(--color-ink)]">
                      {getWeekdaySchedule(focusBlock)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--color-line)] pb-3">
                    <span className="text-sm text-[var(--color-muted)]">Sábado</span>
                    <span className="text-right text-sm font-semibold text-[var(--color-ink)]">
                      {getSaturdaySchedule(focusBlock)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[var(--color-muted)]">Domingo</span>
                    <span className="text-right text-sm font-semibold text-[var(--color-ink)]">
                      {getSundaySchedule(focusBlock)}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          icon={Coffee}
          label={activeBlock ? "Bloque activo" : "Próximo turno"}
          value={activeBlock?.name || upcomingBlock?.name || "Pendiente"}
          tone="text-[var(--color-rose)]"
        />
        <Metric
          icon={CalendarDays}
          label="Bloques cargados"
          value={blocks.length}
          tone="text-[var(--color-clay)]"
        />
        <Metric
          icon={Plane}
          label="Vacaciones"
          value={nextVacation ? `${businessDaysUntil(nextVacation.startDate)} hábiles` : "Sin fecha"}
          tone="text-[var(--color-sage)]"
        />
        <Metric
          icon={Mail}
          label="Correo"
          value={notificationSettings.email ? "Activo" : "Pendiente"}
          tone="text-[var(--color-ink)]"
        />
      </div>
    </section>
  )
}
