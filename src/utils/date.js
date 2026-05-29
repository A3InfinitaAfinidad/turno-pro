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

export const formatMonthTitle = (date) =>
  format(parseDate(date), "MMMM yyyy", { locale: es })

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
