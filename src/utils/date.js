import {
  addDays,
  differenceInBusinessDays,
  differenceInCalendarDays,
  differenceInMilliseconds,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { es } from "date-fns/locale"

export const parseDate = (date) => (date instanceof Date ? date : parseISO(date))

export const toDateKey = (date) => format(parseDate(date), "yyyy-MM-dd")

export const formatShortDate = (date) =>
  format(parseDate(date), "d MMM", { locale: es })

export const formatLongDate = (date) =>
  format(parseDate(date), "EEEE d 'de' MMMM", { locale: es })

export const formatFullDate = (date) =>
  format(parseDate(date), "d 'de' MMMM 'de' yyyy", { locale: es })

export const formatMonthTitle = (date) =>
  format(parseDate(date), "MMMM yyyy", { locale: es })

export const formatMonthName = (date) =>
  format(parseDate(date), "MMMM", { locale: es })

export const formatDateRange = (startDate, endDate) =>
  `${formatShortDate(startDate)} - ${formatShortDate(endDate)}`

export const formatCountdown = (targetDate) => {
  if (!targetDate) {
    return { days: 0, hours: 0, minutes: 0, expired: true }
  }

  const diff = Math.max(0, differenceInMilliseconds(parseDate(targetDate), new Date()))
  const minutesTotal = Math.floor(diff / 60000)
  const days = Math.floor(minutesTotal / 1440)
  const hours = Math.floor((minutesTotal % 1440) / 60)
  const minutes = minutesTotal % 60

  return { days, hours, minutes, expired: diff === 0 }
}

export const buildMonthDays = (monthDate) => {
  const monthStart = startOfMonth(parseDate(monthDate))
  const monthEnd = endOfMonth(monthStart)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => ({
    date,
    key: toDateKey(date),
    isCurrentMonth: isSameMonth(date, monthStart),
    isToday: isToday(date),
  }))
}

export const addMonthsFromDate = (date, amount) => {
  const next = new Date(parseDate(date))
  next.setMonth(next.getMonth() + amount)
  return next
}

export const addDay = (date, amount) => addDays(parseDate(date), amount)

export const isSameCalendarDay = (left, right) =>
  isSameDay(parseDate(left), parseDate(right))

export const daysUntil = (date) =>
  differenceInCalendarDays(parseDate(date), new Date())

export const businessDaysUntil = (date) =>
  Math.max(0, differenceInBusinessDays(parseDate(date), new Date()))

export const getVacationStats = (vacation, today = new Date()) => {
  const start = parseDate(vacation.startDate)
  const end = parseDate(vacation.endDate)
  const todayKey = toDateKey(today)
  const status = todayKey < vacation.startDate
    ? "upcoming"
    : todayKey > vacation.endDate
      ? "finished"
      : "active"

  return {
    status,
    statusLabel: status === "upcoming" ? "Próxima" : status === "active" ? "En curso" : "Finalizada",
    calendarDays: Math.max(0, differenceInCalendarDays(end, start) + 1),
    businessDays: Math.max(0, differenceInBusinessDays(addDays(end, 1), start)),
    daysUntilStart: Math.max(0, differenceInCalendarDays(start, parseDate(today))),
    daysRemaining: status === "active" ? Math.max(0, differenceInCalendarDays(end, parseDate(today)) + 1) : 0,
  }
}

export const formatTime24 = (time) => {
  if (!time) return ''
  const str = String(time).trim()
  const m = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (m) {
    let h = parseInt(m[1], 10)
    const min = m[2]
    const ap = m[3].toUpperCase()
    if (ap === 'PM' && h < 12) h += 12
    if (ap === 'AM' && h === 12) h = 0
    return `${h.toString().padStart(2, '0')}:${min}`
  }
  const m2 = str.match(/(\d{1,2}):(\d{2})/)
  if (m2) {
    const h = parseInt(m2[1], 10)
    const min = m2[2]
    return `${h.toString().padStart(2, '0')}:${min}`
  }
  return str
}

export const formatTime12 = (time) => {
  if (!time) return ''
  const str = String(time).trim()

  const m = str.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  let hour24
  let min
  if (m) {
    let h = parseInt(m[1], 10)
    min = m[2]
    const ap = m[3].toUpperCase()
    if (ap === 'PM' && h < 12) h += 12
    if (ap === 'AM' && h === 12) h = 0
    hour24 = h
  } else {
    const m2 = str.match(/(\d{1,2}):(\d{2})/)
    if (m2) {
      hour24 = parseInt(m2[1], 10)
      min = m2[2]
    } else {
      return str
    }
  }

  const suffix = hour24 >= 12 ? 'p. m.' : 'a. m.'
  let hour12 = hour24 % 12
  if (hour12 === 0) hour12 = 12
  return `${hour12}:${min} ${suffix}`
}
