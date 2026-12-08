import { addMonths, addDays, differenceInCalendarDays, format, parseISO } from "date-fns"

const DATE_FORMAT = "yyyy-MM-dd"

const toDate = (value) => typeof value === "string" ? parseISO(value) : value

export const isSaturday = (date) => toDate(date).getDay() === 6

export const dateKey = (date) => format(toDate(date), DATE_FORMAT)

export const getSaturdaysInRange = (startDate, endDate) => {
  const start = toDate(startDate)
  const end = toDate(endDate)
  const first = addDays(start, (6 - start.getDay() + 7) % 7)
  const result = []
  for (let current = first; current <= end; current = addDays(current, 7)) result.push(dateKey(current))
  return result
}

export const projectNextFreeSaturday = (lastConfirmed, intervalMonths = 3) => {
  if (!lastConfirmed) return null
  const target = addMonths(toDate(lastConfirmed), Math.max(1, Number(intervalMonths) || 3))
  let nearest = target
  let nearestDistance = Infinity
  for (let offset = -3; offset <= 3; offset += 1) {
    const candidate = addDays(target, offset)
    if (!isSaturday(candidate)) continue
    const distance = Math.abs(differenceInCalendarDays(candidate, target))
    if (distance < nearestDistance || (distance === nearestDistance && candidate > nearest)) {
      nearest = candidate
      nearestDistance = distance
    }
  }
  return { date: dateKey(nearest), status: "estimated", source: "projected", notes: "Proyección automática; confirma la fecha con tu horario oficial." }
}

export const deriveConfirmedFreeSaturdays = (blocks = []) => blocks.flatMap((block) => {
  if (block.saturday?.mode !== "free") return []
  return getSaturdaysInRange(block.startDate, block.endDate).map((date) => ({
    id: `schedule-${date}`,
    date,
    status: "confirmed",
    source: "schedule",
    notes: `Derivado de ${block.name}.`,
  }))
})

export const mergeFreeSaturdays = (existing = [], blocks = []) => {
  const byDate = new Map(existing.map((item) => [item.date, item]))
  deriveConfirmedFreeSaturdays(blocks).forEach((item) => {
    byDate.set(item.date, { ...item, ...byDate.get(item.date), status: "confirmed", source: "schedule" })
  })
  return [...byDate.values()].sort((left, right) => left.date.localeCompare(right.date))
}

export const ensureProjectedFreeSaturday = (items = [], intervalMonths = 3) => {
  const confirmed = items.filter((item) => item.status === "confirmed").sort((left, right) => right.date.localeCompare(left.date))
  if (!confirmed.length) return items
  const latest = confirmed[0]
  const projection = projectNextFreeSaturday(latest.date, intervalMonths)
  if (!projection || items.some((item) => item.date === projection.date && item.status !== "missed")) return items
  return [...items, { id: `projected-${projection.date}`, ...projection }].sort((left, right) => left.date.localeCompare(right.date))
}

export const getFreeSaturdayLabel = (status) => ({
  confirmed: "Confirmado",
  estimated: "Estimado",
  taken: "Tomado",
  missed: "No confirmado",
}[status] || "Pendiente")
