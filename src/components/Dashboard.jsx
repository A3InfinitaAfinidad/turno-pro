import { Briefcase, CalendarDays, Clock, Coffee, FileUp, Mail, Plane, Sparkles } from "lucide-react"
import { useMemo } from "react"
import { THEME } from "./ThemeStyles"
import { useCountdown } from "../hooks/useCountdown"
import {
  formatDateRange,
  formatLongDate,
  formatMonthName,
  formatShortDate,
  getVacationStats,
} from "../utils/date"
import {
  findActiveBlock,
  findUpcomingBlock,
  getBlockPeriod,
  getDayStatus,
  getFocusBlock,
  getNextChange,
  getNextFreeSaturday,
  getSaturdaySchedule,
  getSundaySchedule,
  getTodayCopy,
  getWeekdaySchedule,
  getWeeklyRestDays,
} from "../utils/schedule"

const formatRestDay = (date) => {
  const label = formatLongDate(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div style={{
      borderRadius: '8px',
      border: `1px solid ${THEME.colors.border}`,
      backgroundColor: THEME.colors.surface,
      padding: '16px',
      boxShadow: THEME.shadows.soft,
    }}>
      <div style={{
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '12px',
        fontWeight: 500,
        color: THEME.colors.textSecondary,
      }}>
        <Icon style={{ width: '16px', height: '16px' }} />
        {label}
      </div>
      <p style={{
        fontSize: '20px',
        fontWeight: 600,
        lineHeight: '1.25',
        color: THEME.colors.textPrimary,
      }}>
        {value}
      </p>
    </div>
  )
}

export function Dashboard({ blocks, vacations, freeSaturdayPlan, notificationSettings, onNavigate, onImportSchedule }) {
  const activeBlock = useMemo(() => findActiveBlock(blocks), [blocks])
  const upcomingBlock = useMemo(() => findUpcomingBlock(blocks), [blocks])
  const focusBlock = useMemo(() => getFocusBlock(blocks), [blocks])
  const todayStatus = useMemo(
    () => getDayStatus(new Date(), blocks, vacations, freeSaturdayPlan),
    [blocks, vacations, freeSaturdayPlan],
  )
  const todayCopy = getTodayCopy(todayStatus)
  const nextChange = useMemo(() => getNextChange(blocks), [blocks])
  const countdown = useCountdown(nextChange.targetDate)
  const nextFreeSaturday = useMemo(
    () => getNextFreeSaturday(freeSaturdayPlan),
    [freeSaturdayPlan],
  )

  const dashboardVacation = useMemo(() => {
    const sorted = [...vacations].sort((left, right) => left.startDate.localeCompare(right.startDate))
    return sorted.find((vacation) => getVacationStats(vacation).status !== "finished") || sorted.at(-1)
  }, [vacations])
  const dashboardVacationStats = dashboardVacation ? getVacationStats(dashboardVacation) : null
  const dashboardVacationLabel = dashboardVacation && dashboardVacationStats
    ? `${formatMonthName(dashboardVacation.startDate)} · ${dashboardVacationStats.status === "upcoming"
      ? `Faltan ${dashboardVacationStats.daysUntilStart} días`
      : dashboardVacationStats.status === "active"
        ? "En curso"
        : "Finalizadas"}`
    : "Sin fecha"

  if (!blocks.length) {
    return (
      <section className="rounded-xl border border-dashed border-[var(--color-line)] bg-white/85 p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <p className="text-sm font-semibold text-[var(--color-rose)]">Primer paso</p>
        <h1 className="mt-2 font-poppins text-3xl font-semibold text-[var(--color-ink)]">Tu agenda está lista para comenzar</h1>
        <p className="mt-3 max-w-xl text-[var(--color-muted)]">Crea tu primer período manualmente o importa un respaldo JSON de TurnoPro. Nada se guardará hasta que confirmes la información.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => onNavigate?.("bloques")} className="inline-flex h-11 items-center rounded-lg bg-[var(--color-rose)] px-4 text-sm font-semibold text-white">Crear período</button>
          <button type="button" onClick={onImportSchedule} className="inline-flex h-11 items-center rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">Importar horario</button>
          <button type="button" onClick={() => onNavigate?.("configuracion")} className="inline-flex h-11 items-center rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">Importar respaldo JSON</button>
        </div>
      </section>
    )
  }

  const getStatusColor = (type) => {
    switch(type) {
      case 'vacation':
        return THEME.colors.warning
      case 'free_saturday':
        return THEME.colors.accent
      default:
        return THEME.colors.primary
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--color-rose)]">TurnoPro</p>
          <p className="text-sm text-[var(--color-muted)]">Tu jornada, organizada.</p>
        </div>
        <button type="button" onClick={onImportSchedule} className="inline-flex h-11 items-center gap-2 rounded-lg border border-[var(--color-line)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)]">
          <FileUp className="size-4" />
          Importar horario
        </button>
      </div>
      <div style={{
        overflow: 'hidden',
        borderRadius: '12px',
        border: `1px solid ${THEME.colors.border}`,
        backgroundColor: THEME.colors.surface,
        boxShadow: THEME.shadows.soft,
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 0,
        }}>
          <div style={{ padding: '24px', borderRight: `1px solid ${THEME.colors.border}` }}>
            <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
              <span style={{
                borderRadius: '12px',
                border: `1px solid ${getStatusColor(todayStatus.type)}`,
                backgroundColor: `${getStatusColor(todayStatus.type)}20`,
                color: getStatusColor(todayStatus.type),
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 600,
              }}>
                {todayStatus.label}
              </span>
              <span style={{
                borderRadius: '12px',
                border: `1px solid ${THEME.colors.border}`,
                backgroundColor: THEME.colors.surface,
                color: THEME.colors.textSecondary,
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 500,
              }}>
                {formatLongDate(new Date())}
              </span>
            </div>

            <h1 style={{
              maxWidth: '600px',
              fontFamily: THEME.fonts.primary,
              fontSize: '32px',
              fontWeight: 600,
              lineHeight: '1.2',
              color: THEME.colors.textPrimary,
              margin: '0 0 8px 0',
            }}>
              {todayCopy.title}
            </h1>
            <p style={{
              maxWidth: '600px',
              fontSize: '16px',
              color: THEME.colors.textSecondary,
              margin: '0 0 20px 0',
            }}>
              {todayCopy.subtitle}
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginBottom: '16px',
            }}>
              <Metric icon={Clock} label="Días" value={countdown.days} />
              <Metric icon={Clock} label="Horas" value={countdown.hours} />
              <Metric icon={Clock} label="Min" value={countdown.minutes} />
            </div>

            <div style={{
              borderRadius: '8px',
              border: `1px solid ${THEME.colors.border}`,
              backgroundColor: `${THEME.colors.surface}CC`,
              padding: '16px',
              marginBottom: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <CalendarDays style={{
                  marginTop: '4px',
                  width: '20px',
                  height: '20px',
                  color: THEME.colors.primary,
                  flexShrink: 0,
                }} />
                <div>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: THEME.colors.textPrimary,
                    margin: '0 0 4px 0',
                  }}>
                    {nextChange.label}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    color: THEME.colors.textSecondary,
                    margin: 0,
                  }}>
                    {nextChange.block
                      ? `${nextChange.block.name} · ${getBlockPeriod(nextChange.block)}`
                      : "Agrega un nuevo período para activar el countdown."}
                  </p>
                </div>
              </div>
            </div>

            {nextFreeSaturday ? (
              <div style={{
                borderRadius: '8px',
                border: `1px solid ${THEME.colors.accent}40`,
                backgroundColor: `${THEME.colors.accent}15`,
                padding: '16px',
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                  <Sparkles style={{
                    marginTop: '4px',
                    width: '20px',
                    height: '20px',
                    color: THEME.colors.accent,
                    flexShrink: 0,
                  }} />
                  <div>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: THEME.colors.textPrimary,
                      margin: '0 0 4px 0',
                    }}>
                      Próximo sábado libre
                    </p>
                    <p style={{
                      fontSize: '14px',
                      color: THEME.colors.textSecondary,
                      margin: 0,
                    }}>
                      En {nextFreeSaturday.monthLabel} te toca sábado libre:{" "}
                      {nextFreeSaturday.longLabel}.
                      {nextFreeSaturday.estimated ? " Estimado por regla trimestral." : ""}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div style={{
            borderLeft: `1px solid ${THEME.colors.border}`,
            backgroundColor: `${THEME.colors.primary}08`,
            padding: '24px',
          }}>
            <div style={{
              borderRadius: '8px',
              backgroundColor: `${THEME.colors.surface}A6`,
              padding: '16px',
            }}>
              <div style={{
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}>
                <div>
                  <p style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.14em',
                    color: THEME.colors.textSecondary,
                    margin: 0,
                  }}>
                    PERÍODO VIGENTE
                  </p>
                  <p style={{
                    marginTop: '8px',
                    fontSize: '24px',
                    fontWeight: 600,
                    color: THEME.colors.textPrimary,
                    margin: 0,
                  }}>
                    {focusBlock?.name || "Sin período"}
                  </p>
                </div>
                <Briefcase style={{
                  width: '28px',
                  height: '28px',
                  color: THEME.colors.primary,
                  flexShrink: 0,
                }} />
              </div>

              {focusBlock ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    paddingBottom: '12px',
                  }}>
                    <span style={{ fontSize: '14px', color: THEME.colors.textSecondary }}>Período</span>
                    <span style={{
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: THEME.colors.textPrimary,
                    }}>
                      {formatDateRange(focusBlock.startDate, focusBlock.endDate)}
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    paddingBottom: '12px',
                  }}>
                    <span style={{ fontSize: '14px', color: THEME.colors.textSecondary }}>Lunes a viernes</span>
                    <span style={{
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: THEME.colors.textPrimary,
                    }}>
                      {getWeekdaySchedule(focusBlock)}
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    borderBottom: `1px solid ${THEME.colors.border}`,
                    paddingBottom: '12px',
                  }}>
                    <span style={{ fontSize: '14px', color: THEME.colors.textSecondary }}>Sábado</span>
                    <span style={{
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: THEME.colors.textPrimary,
                    }}>
                      {getSaturdaySchedule(focusBlock)}
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}>
                    <span style={{ fontSize: '14px', color: THEME.colors.textSecondary }}>Domingo</span>
                    <span style={{
                      textAlign: 'right',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: THEME.colors.textPrimary,
                    }}>
                      {getSundaySchedule(focusBlock)}
                    </span>
                  </div>
                  {focusBlock.compensationDates?.length ? (
                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                      borderTop: `1px solid ${THEME.colors.border}`,
                      paddingTop: '12px',
                    }}>
                      <span style={{ fontSize: '14px', color: THEME.colors.textSecondary }}>Descansos compensatorios</span>
                      <span style={{
                        maxWidth: '65%',
                        textAlign: 'right',
                        fontSize: '13px',
                        fontWeight: 600,
                        lineHeight: '1.4',
                        color: THEME.colors.primary,
                      }}>
                        {getWeeklyRestDays(focusBlock).map((week) => (
                          <span key={week.number} style={{ display: 'block' }}>
                            Semana {week.number}: {week.dates.map((item) => formatRestDay(item.date)).join(' + ')}
                          </span>
                        ))}
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
      }}>
        <Metric
          icon={Coffee}
          label={activeBlock ? "Período activo" : "Próximo horario"}
          value={activeBlock?.name || upcomingBlock?.name || "Pendiente"}
          tone="primary"
        />
        <Metric
          icon={CalendarDays}
          label="Períodos cargados"
          value={blocks.length}
          tone="primary"
        />
        <Metric
          icon={Plane}
          label="Vacaciones"
          value={dashboardVacationLabel}
          tone="warning"
        />
        <Metric
          icon={Sparkles}
          label="Sábado libre"
          value={nextFreeSaturday ? formatShortDate(nextFreeSaturday.date) : "Pendiente"}
          tone="accent"
        />
        <Metric
          icon={Mail}
          label="Correo"
          value={notificationSettings.email ? "Activo" : "Pendiente"}
          tone="primary"
        />
      </div>
    </section>
  )
}
