import * as pdfjsLib from "pdfjs-dist"
import { createWorker } from "tesseract.js"
import { normalizeExtractedPeriod } from "./scheduleImportFormat.js"

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()

const MONTHS = {
  enero: 1,
  ene: 1,
  febrero: 2,
  feb: 2,
  marzo: 3,
  mar: 3,
  abril: 4,
  abr: 4,
  mayo: 5,
  may: 5,
  junio: 6,
  jun: 6,
  julio: 7,
  jul: 7,
  agosto: 8,
  ago: 8,
  septiembre: 9,
  setiembre: 9,
  sep: 9,
  octubre: 10,
  oct: 10,
  noviembre: 11,
  nov: 11,
  diciembre: 12,
  dic: 12,
}

const MONTH_PATTERN = Object.keys(MONTHS).sort((left, right) => right.length - left.length).join("|")

const cleanText = (value) => value
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/\u00a0/g, " ")
  .replace(/[|]+/g, " ")
  .replace(/[ \t]+/g, " ")
  .replace(/\r/g, "")
  .trim()

const toIsoDate = (day, month, year) => {
  if (!day || !month || !year) return ""
  const date = new Date(Date.UTC(year, month - 1, day))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return ""
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

const getYear = (text, fileName) => {
  const match = `${fileName} ${text}`.match(/\b(20\d{2})\b/)
  return match ? Number(match[1]) : ""
}

const parseDateRanges = (text, year) => {
  const ranges = []
  const monthNames = `(?:${MONTH_PATTERN})`
  const numeric = /\b(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\s*(?:al|a|hasta|[-–—])\s*(\d{1,2})[./-](\d{1,2})[./-](20\d{2})\b/gi
  const named = new RegExp(`\\b(\\d{1,2})\\s*(?:de\\s+)?(${monthNames})\\s*(?:al|a|hasta|[-–—])\\s*(\\d{1,2})\\s*(?:de\\s+)?(${monthNames})(?:\\s*(20\\d{2}))?`, "gi")
  const compact = new RegExp(`\\b(${monthNames})\\s+(\\d{1,2})\\s*[-–—]\\s*(\\d{1,2})(?:\\s*,?\\s*(20\\d{2}))?`, "gi")

  for (const match of text.matchAll(numeric)) {
    ranges.push({
      index: match.index,
      raw: match[0],
      startDate: toIsoDate(Number(match[1]), Number(match[2]), Number(match[3])),
      endDate: toIsoDate(Number(match[4]), Number(match[5]), Number(match[6])),
    })
  }

  for (const match of text.matchAll(named)) {
    const startMonth = MONTHS[match[2].toLowerCase()]
    const endMonth = MONTHS[match[4].toLowerCase()]
    const rangeYear = Number(match[5]) || year
    ranges.push({
      index: match.index,
      raw: match[0],
      startDate: toIsoDate(Number(match[1]), startMonth, rangeYear),
      endDate: toIsoDate(Number(match[3]), endMonth, rangeYear),
    })
  }

  for (const match of text.matchAll(compact)) {
    const month = MONTHS[match[1].toLowerCase()]
    const rangeYear = Number(match[4]) || year
    ranges.push({
      index: match.index,
      raw: match[0],
      startDate: toIsoDate(Number(match[2]), month, rangeYear),
      endDate: toIsoDate(Number(match[3]), month, rangeYear),
    })
  }

  return ranges
    .filter((range) => range.startDate && range.endDate)
    .sort((left, right) => left.index - right.index)
    .filter((range, index, all) => all.findIndex((item) => item.startDate === range.startDate && item.endDate === range.endDate) === index)
}

const parseCompensationNotes = (text, year) => {
  const weekday = "(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)"
  const month = `(${MONTH_PATTERN})`
  const pattern = new RegExp(
    `${weekday}\\s+(\\d{1,2})\\s+y\\s+${weekday}\\s+(\\d{1,2})[\\s\\S]{0,180}?periodo\\s+(\\d{1,2})\\s+${month}\\s+(?:al|a|hasta|[-–—])\\s+(\\d{1,2})\\s+${month}`,
    "gi",
  )

  return [...text.matchAll(pattern)].map((match) => {
    const periodStartMonth = MONTHS[match[4].toLowerCase()]
    const periodEndMonth = MONTHS[match[6].toLowerCase()]
    const periodStartDate = toIsoDate(Number(match[3]), periodStartMonth, year)
    const periodEndDate = toIsoDate(Number(match[5]), periodEndMonth, year)
    return {
      periodStartDate,
      periodEndDate,
      dates: [
        toIsoDate(Number(match[1]), periodStartMonth, year),
        toIsoDate(Number(match[2]), periodStartMonth, year),
      ].filter(Boolean),
    }
  })
}

const normalizeMeridiem = (value) => value
  .toLowerCase()
  .replace(/[.\s]/g, "")
  .replace("a.m", "am")
  .replace("p.m", "pm")

const to24Hour = (value, fallbackMeridiem = "") => {
  const match = value.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/i)
  if (!match) return ""
  let hour = Number(match[1])
  const minute = Number(match[2] || "00")
  const meridiem = normalizeMeridiem(match[3] || fallbackMeridiem)
  if (minute > 59 || hour > 23 || (meridiem && hour > 12)) return ""
  if (meridiem === "pm" && hour < 12) hour += 12
  if (meridiem === "am" && hour === 12) hour = 0
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
}

const findTimeRanges = (text) => {
  const time = String.raw`\d{1,2}(?::\d{2})?\s*(?:a\s*\.?m\.?|p\s*\.?m\.?)?`
  const pattern = new RegExp(`(${time})\\s*(?:-|–|—|a|hasta)\\s*(${time})`, "gi")
  return [...text.matchAll(pattern)].map((match) => ({
    index: match.index,
    raw: match[0],
    start: to24Hour(match[1], match[2].match(/a\s*\.?m\.?|p\s*\.?m\.?/i)?.[0] || ""),
    end: to24Hour(match[2], match[1].match(/a\s*\.?m\.?|p\s*\.?m\.?/i)?.[0] || ""),
  })).filter((range) => range.start && range.end)
}

const extractPeriod = (range, segment, index, compensationDates = []) => {
  const times = findTimeRanges(segment)
  const lowerSegment = segment.toLowerCase()
  const saturdayLabelIndex = lowerSegment.indexOf("sabado")
  const hasSaturday = saturdayLabelIndex >= 0
  const hasSunday = lowerSegment.includes("domingo")
  const saturdayTime = saturdayLabelIndex >= 0
    ? times.find((time) => time.index > saturdayLabelIndex)
    : (!hasSunday && times.length >= 2 ? times[1] : null)
  const weekdayTime = times.find((time) => !saturdayTime || time.index < saturdayTime.index) || times[0]
  const saturdayIsFree = /sabado[^\n]{0,45}\b(?:libre|descanso|no trabaja)/i.test(segment)
  const sundayIsWorked = /domingo[^\n]{0,60}\b(?:trabaj|turno|08:|09:|10:|11:|12:|1:|2:|3:|4:|5:|6:|7:|8:|9:)/i.test(segment)
  const saturdayIsFreeByRule = saturdayIsFree || sundayIsWorked
  const noteParts = []
  if (!range.startDate || !range.endDate) noteParts.push("Fecha pendiente de confirmar.")
  if (!weekdayTime) noteParts.push("Horario L-V pendiente de confirmar.")
  if (hasSaturday && !saturdayTime && !saturdayIsFree) noteParts.push("Horario de sábado pendiente de confirmar.")
  if (!hasSaturday && !hasSunday && !saturdayTime) noteParts.push("Configuración de sábado pendiente de confirmar.")

  return normalizeExtractedPeriod({
    name: `Período ${index + 1}`,
    status: range.startDate && range.endDate && weekdayTime ? "confirmed" : "pending",
    startDate: range.startDate,
    endDate: range.endDate,
    weekdayStart: weekdayTime?.start || "",
    weekdayEnd: weekdayTime?.end || "",
    saturday: saturdayIsFreeByRule
      ? { mode: "free", start: "", end: "" }
      : saturdayTime
        ? { mode: "worked", start: saturdayTime.start, end: saturdayTime.end }
        : { mode: "pending", start: "", end: "" },
    sunday: { mode: sundayIsWorked ? "worked" : "free" },
    compensationDates,
    notes: noteParts.join(" "),
  }, index)
}

export const parseScheduleText = (rawText, fileName = "") => {
  const text = cleanText(rawText)
  const year = getYear(text, fileName)
  const ranges = parseDateRanges(text, year)
  const compensationNotes = parseCompensationNotes(text, year)
  return ranges.map((range, index) => {
    const nextRange = ranges[index + 1]
    const segment = text.slice(range.index, nextRange?.index || text.length)
    const note = compensationNotes.find((item) => item.periodStartDate === range.startDate && item.periodEndDate === range.endDate)
    return extractPeriod(range, segment, index, note?.dates || [])
  })
}

export const extractPdfText = async (file, onProgress) => {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
  const pages = []
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    pages.push(content.items.map((item) => item.str || "").join(" "))
    onProgress?.({ current: pageNumber, total: pdf.numPages, label: `Leyendo página ${pageNumber} de ${pdf.numPages}` })
  }
  return pages.join("\n")
}

export const extractImageText = async (file, onProgress) => {
  const worker = await createWorker("spa", 1, {
    logger: (message) => onProgress?.({ current: message.progress || 0, total: 1, label: message.status || "Reconociendo texto" }),
  })
  try {
    const result = await worker.recognize(file)
    return result.data.text
  } finally {
    await worker.terminate()
  }
}

export const extractPdfOcrText = async (file, onProgress) => {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
  const worker = await createWorker("spa", 1, {
    logger: (message) => onProgress?.({ current: message.progress || 0, total: 1, label: message.status || "Reconociendo texto del PDF" }),
  })
  const pages = []

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const viewport = page.getViewport({ scale: 2 })
      const canvas = document.createElement("canvas")
      canvas.width = viewport.width
      canvas.height = viewport.height
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise
      const result = await worker.recognize(canvas)
      pages.push(result.data.text)
      onProgress?.({ current: pageNumber, total: pdf.numPages, label: `Reconociendo página ${pageNumber} de ${pdf.numPages}` })
    }
  } finally {
    await worker.terminate()
  }

  return pages.join("\n")
}

export const readScheduleFileLocally = async (file, onProgress) => {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  const isImage = file.type.startsWith("image/")
  if (!isPdf && !isImage) throw new Error("El lector local admite PDF, JPG, PNG o WEBP.")
  let text = isPdf ? await extractPdfText(file, onProgress) : await extractImageText(file, onProgress)
  let periods = parseScheduleText(text, file.name)

  if (isPdf && !periods.length) {
    onProgress?.({ current: 0, total: 1, label: "PDF escaneado detectado; activando OCR local" })
    text = await extractPdfOcrText(file, onProgress)
    periods = parseScheduleText(text, file.name)
  }

  return { periods, text, source: isPdf ? "pdf-local" : "ocr-local" }
}
