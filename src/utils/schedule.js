import { addDays, compareAsc, endOfDay, isAfter, isWithinInterval, startOfDay } from "date-fns"
import { formatDateRange, parseDate, toDateKey } from "./date"

export const sortBlocks = (blocks) =>
  [...blocks].sort((left, right) =>
    compareAsc(parseDate(left.startDate), parseDate(right.startDate)),
  )

export const getBlockPeriod = (block) =>
  block ? formatDateRange(block.startDate, block.endDate) : "Sin bloque registrado"

export const getWeekdaySchedule = (block) =>
  `${block.weekdayStart} - ${block.weekdayEnd}`

export const getSaturdaySchedule = (block) => {
  if (block.saturday.mode === "worked") {
    return `${block.saturday.start} - ${block.saturday.end}`
  }

  return "Libre"
}

export const getSundaySchedule = (block) =>
  block.sunday.mode === "worked" ? "Trabajado" : "Libre"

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

export const getDayStatus = (date, blocks) => {
  const block = findActiveBlock(blocks, date)
  const dayKey = toDateKey(date)

  if (!block) {
    return { type: "empty", label: "Sin turno", block: null, detail: "" }
  }

  if (block.compensationDates?.includes(dayKey)) {
    return {
      type: "compensatory",
      label: "Compensatorio",
      block,
      detail: "Día libre compensatorio",
    }
  }

  const day = parseDate(date).getDay()

  if (day >= 1 && day <= 5) {
    return {
      type: "weekday",
      label: "Turno",
      block,
      detail: getWeekdaySchedule(block),
    }
  }

  if (day === 6) {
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
  empty: "border-stone-200 bg-white/75 text-stone-500",
  weekday: "border-rose-200 bg-rose-50 text-rose-950",
  "saturday-worked": "border-amber-200 bg-amber-50 text-amber-950",
  "saturday-free": "border-emerald-200 bg-emerald-50 text-emerald-950",
  "sunday-worked": "border-purple-200 bg-purple-50 text-purple-950",
  "sunday-free": "border-teal-200 bg-teal-50 text-teal-950",
  compensatory: "border-sky-200 bg-sky-50 text-sky-950",
}
