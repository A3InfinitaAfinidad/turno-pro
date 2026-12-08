import { addDays, compareAsc, differenceInCalendarDays, endOfDay, isAfter, isWithinInterval, startOfDay } from "date-fns"
import {
  formatDateRange,
  formatLongDate,
  formatMonthTitle,
  formatTime12,
  parseDate,
  toDateKey,
} from "./date.js"

export const sortBlocks = (blocks) =>
  [...blocks].sort((left, right) =>
    compareAsc(parseDate(left.startDate), parseDate(right.startDate)),
  )

export const getBlockPeriod = (block) =>
  block ? formatDateRange(block.startDate, block.endDate) : "Sin bloque registrado"

export const isPendingBlock = (block) => block?.status === "pending"

export const getWeekdaySchedule = (block) =>
  isPendingBlock(block) || !block.weekdayStart || !block.weekdayEnd
    ? "Por confirmar"
    : `${formatTime12(block.weekdayStart)} - ${formatTime12(block.weekdayEnd)}`

export const getSaturdaySchedule = (block) => {
  if (block.sunday.mode === "worked") {
    return "Libre"
  }

  if (isPendingBlock(block) || block.saturday.mode === "pending") {
    return "Por confirmar"
  }

  if (block.saturday.mode === "worked") {
    return `${formatTime12(block.saturday.start)} - ${formatTime12(block.saturday.end)}`
  }

  return "Libre"
}

export const getSundaySchedule = (block) =>
  block.sunday.mode === "worked" ? "Trabajado" : "Libre"

export const getWeeklyRestDays = (block) => {
  if (!block || block.sunday?.mode !== "worked") return []

  const start = parseDate(block.startDate)
  const end = parseDate(block.endDate)
  const weekCount = Math.max(1, Math.ceil((differenceInCalendarDays(end, start) + 1) / 7))
  const compensationDates = [...(block.compensationDates || [])].sort()

  return Array.from({ length: weekCount }, (_, index) => {
    const weekStart = addDays(start, index * 7)
    const weekEnd = addDays(weekStart, 6)
    const saturday = Array.from({ length: 7 }, (_, dayIndex) => addDays(weekStart, dayIndex))
      .find((date) => date.getDay() === 6 && date <= end)
    const dates = [
      compensationDates[index] ? { date: compensationDates[index], kind: "weekday" } : null,
      saturday ? { date: toDateKey(saturday), kind: "saturday" } : null,
    ].filter(Boolean)

    return { number: index + 1, start: weekStart, end: weekEnd, dates }
  }).filter((week) => week.dates.length)
}

const getWeekdayOrdinal = (date) => Math.floor((parseDate(date).getDate() - 1) / 7) + 1

const getNthWeekdayOfMonth = (year, monthIndex, weekday, ordinal) => {
  const firstOfMonth = new Date(year, monthIndex, 1)
  const offset = (weekday - firstOfMonth.getDay() + 7) % 7
  return new Date(year, monthIndex, 1 + offset + (ordinal - 1) * 7)
}

export const getFreeSaturdayOccurrences = (plan, fallbackEndDate = "2026-12-31") => {
  if (!plan?.anchorDate) {
    return []
  }

  const anchorDate = parseDate(plan.anchorDate)
  const endDate = parseDate(plan.estimatedUntil || fallbackEndDate)
  const ordinal = getWeekdayOrdinal(anchorDate)
  const interval = plan.monthsInterval || 3
  const occurrences = []

  for (let monthOffset = 0; monthOffset <= 18; monthOffset += interval) {
    const targetMonth = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + monthOffset, 1)
    const occurrence = getNthWeekdayOfMonth(
      targetMonth.getFullYear(),
      targetMonth.getMonth(),
      6,
      ordinal,
    )

    if (occurrence > endDate) {
      break
    }

    if (occurrence >= startOfDay(anchorDate)) {
      occurrences.push({
        date: occurrence,
        key: toDateKey(occurrence),
        estimated: toDateKey(occurrence) !== plan.anchorDate,
        monthLabel: formatMonthTitle(occurrence).split(" ")[0],
        longLabel: formatLongDate(occurrence),
      })
    }
  }

  return occurrences
}

export const findFreeSaturdayOccurrence = (date, plan) => {
  const key = toDateKey(date)
  return getFreeSaturdayOccurrences(plan).find((occurrence) => occurrence.key === key)
}

export const getNextFreeSaturday = (plan, date = new Date()) => {
  const today = startOfDay(parseDate(date))
  return getFreeSaturdayOccurrences(plan).find(
    (occurrence) => startOfDay(occurrence.date) >= today,
  )
}

export const findActiveBlock = (blocks, date = new Date()) =>
  sortBlocks(blocks).find((block) =>
    isWithinInterval(parseDate(date), {
      start: startOfDay(parseDate(block.startDate)),
      end: endOfDay(parseDate(block.endDate)),
    }),
  )

export const findUpcomingBlock = (blocks, date = new Date()) =>
  sortBlocks(blocks).find((block) =>
    isAfter(startOfDay(parseDate(block.startDate)), startOfDay(parseDate(date))),
  )

export const getFocusBlock = (blocks, date = new Date()) =>
  findActiveBlock(blocks, date) || findUpcomingBlock(blocks, date) || sortBlocks(blocks)[0]

export const findActiveVacation = (vacations = [], date = new Date()) =>
  vacations.find((vacation) =>
    isWithinInterval(parseDate(date), {
      start: startOfDay(parseDate(vacation.startDate)),
      end: endOfDay(parseDate(vacation.endDate)),
    }),
  )

export const getNextChange = (blocks, date = new Date()) => {
  const activeBlock = findActiveBlock(blocks, date)

  if (activeBlock) {
    return {
      label: "Termina el bloque activo",
      targetDate: startOfDay(addDays(parseDate(activeBlock.endDate), 1)),
      block: activeBlock,
    }
  }

  const upcomingBlock = findUpcomingBlock(blocks, date)

  if (upcomingBlock) {
    return {
      label: "Inicia el próximo bloque",
      targetDate: startOfDay(parseDate(upcomingBlock.startDate)),
      block: upcomingBlock,
    }
  }

  return { label: "Sin próximo cambio", targetDate: null, block: null }
}

export const getDayStatus = (date, blocks, vacations = [], freeSaturdayPlan = null) => {
  const vacation = findActiveVacation(vacations, date)

  if (vacation) {
    return {
      type: "vacation",
      label: "Vacaciones",
      block: null,
      vacation,
      detail: vacation.label,
    }
  }

  const block = findActiveBlock(blocks, date)
  const dayKey = toDateKey(date)
  const freeSaturdayOccurrence = findFreeSaturdayOccurrence(date, freeSaturdayPlan)

  if (freeSaturdayOccurrence) {
    return {
      type: "saturday-free",
      label: "Libre",
      block,
      detail: freeSaturdayOccurrence.estimated
        ? "Sábado libre trimestral estimado"
        : "Sábado libre confirmado",
      freeSaturday: freeSaturdayOccurrence,
    }
  }

  const compensationBlock = blocks.find((candidate) => candidate.compensationDates?.includes(dayKey))

  if (compensationBlock) {
    return {
      type: "compensatory",
      label: "Compensatorio",
      block: compensationBlock,
      detail: "Día libre compensatorio",
    }
  }

  if (!block) {
    return { type: "empty", label: "Sin turno", block: null, detail: "" }
  }

  const day = parseDate(date).getDay()

  if (isPendingBlock(block) && day !== 0) {
    return {
      type: "pending",
      label: "Por confirmar",
      block,
      detail: "Horario pendiente",
    }
  }

  if (day >= 1 && day <= 5) {
    return {
      type: "weekday",
      label: "Turno",
      block,
      detail: getWeekdaySchedule(block),
    }
  }

  if (day === 6) {
    if (block.sunday.mode === "worked") {
      return {
        type: "saturday-free",
        label: "Libre",
        block,
        detail: "Día libre de descanso",
      }
    }

    if (block.saturday.mode === "worked") {
      return {
        type: "saturday-worked",
        label: "Sábado",
        block,
        detail: getSaturdaySchedule(block),
      }
    }

    return {
      type: "saturday-free",
      label: "Libre",
      block,
      detail: "Sábado libre",
    }
  }

  if (block.sunday.mode === "worked") {
    return {
      type: "sunday-worked",
      label: "Domingo",
      block,
      detail: "Domingo trabajado",
    }
  }

  return {
    type: "sunday-free",
    label: "Libre",
    block,
    detail: "Domingo libre",
  }
}

export const getTodayCopy = (status) => {
  if (status.type === "vacation") {
    return {
      title: "Día de vacaciones",
      subtitle: status.detail || "No hay turno programado para hoy.",
    }
  }

  if (!status.block) {
    return {
      title: "Sin turno activo hoy",
      subtitle: "La primera rotación cargada empieza más adelante.",
    }
  }

  if (status.type === "weekday") {
    return { title: "Turno laboral", subtitle: status.detail }
  }

  if (status.type === "saturday-worked") {
    return { title: "Sábado trabajado", subtitle: status.detail }
  }

  if (status.type === "sunday-worked") {
    return { title: "Domingo trabajado", subtitle: "Registrar compensatorio al confirmarlo." }
  }

  if (status.type === "compensatory") {
    return { title: "Día compensatorio", subtitle: "Libre por domingo trabajado." }
  }

  return { title: "Día libre", subtitle: status.detail }
}

export const statusTone = {
  empty: "border-[var(--color-line)] bg-white/75 text-[var(--color-muted)]",
  pending: "border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]",
  weekday: "border-[var(--color-rose)]/20 bg-[var(--color-rose)]/10 text-[var(--color-rose)]",
  "saturday-worked": "border-[var(--color-warning)]/20 bg-[var(--color-warning)]/10 text-[var(--color-warning)]",
  "saturday-free": "border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
  "sunday-worked": "border-[var(--color-primary)]/20 bg-[var(--color-primary)]/10 text-[var(--color-primary)]",
  "sunday-free": "border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
  compensatory: "border-[var(--color-primary-hover)]/20 bg-[var(--color-primary-hover)]/10 text-[var(--color-primary-hover)]",
  vacation: "border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 text-[var(--color-accent)]",
}
