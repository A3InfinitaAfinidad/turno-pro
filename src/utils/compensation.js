const KNOWN_COMPENSATION_DATES = {
  "2027-01-18|2027-01-31": ["2027-01-21", "2027-01-29"],
  "2027-03-15|2027-03-28": ["2027-03-22", "2027-03-29"],
  "2027-06-21|2027-07-04": ["2027-06-23", "2027-06-29"],
}
const KNOWN_SCHEDULE_DEFAULTS = {
  "2026-12-14|2026-12-27": {
    weekdayStart: "07:30",
    weekdayEnd: "16:15",
    saturday: { mode: "worked", start: "12:00", end: "19:00" },
    sunday: { mode: "free" },
  },
  "2027-01-04|2027-01-17": {
    weekdayStart: "15:30",
    weekdayEnd: "23:00",
    saturday: { mode: "worked", start: "16:30", end: "00:00" },
    sunday: { mode: "free" },
  },
  "2027-01-18|2027-01-31": {
    weekdayStart: "08:00",
    weekdayEnd: "16:45",
    saturday: { mode: "free", start: "", end: "" },
    sunday: { mode: "worked" },
  },
  "2027-02-01|2027-02-14": {
    weekdayStart: "09:00",
    weekdayEnd: "17:45",
    saturday: { mode: "worked", start: "09:00", end: "15:30" },
    sunday: { mode: "free" },
  },
  "2027-02-15|2027-02-28": {
    weekdayStart: "07:00",
    weekdayEnd: "15:45",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
  },
  "2027-03-01|2027-03-14": {
    weekdayStart: "10:00",
    weekdayEnd: "18:15",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
  },
  "2027-03-15|2027-03-28": {
    weekdayStart: "08:00",
    weekdayEnd: "16:45",
    saturday: { mode: "free", start: "", end: "" },
    sunday: { mode: "worked" },
  },
  "2027-03-29|2027-04-11": {
    weekdayStart: "12:45",
    weekdayEnd: "21:00",
    saturday: { mode: "worked", start: "15:00", end: "21:00" },
    sunday: { mode: "free" },
  },
  "2027-04-12|2027-04-25": {
    weekdayStart: "08:30",
    weekdayEnd: "17:15",
    saturday: { mode: "worked", start: "12:30", end: "19:00" },
    sunday: { mode: "free" },
  },
  "2027-04-26|2027-05-09": {
    weekdayStart: "07:00",
    weekdayEnd: "15:45",
    saturday: { mode: "worked", start: "10:00", end: "16:30" },
    sunday: { mode: "free" },
  },
  "2027-05-10|2027-05-23": {
    weekdayStart: "12:00",
    weekdayEnd: "20:15",
    saturday: { mode: "worked", start: "09:00", end: "15:30" },
    sunday: { mode: "free" },
  },
  "2027-05-24|2027-06-06": {
    weekdayStart: "09:00",
    weekdayEnd: "17:45",
    saturday: { mode: "worked", start: "08:00", end: "14:30" },
    sunday: { mode: "free" },
  },
  "2027-06-07|2027-06-20": {
    weekdayStart: "15:30",
    weekdayEnd: "23:00",
    saturday: { mode: "worked", start: "15:30", end: "23:00" },
    sunday: { mode: "free" },
  },
  "2027-06-21|2027-07-04": {
    weekdayStart: "08:00",
    weekdayEnd: "16:45",
    saturday: { mode: "free", start: "", end: "" },
    sunday: { mode: "worked" },
  },
  "2027-07-05|2027-07-18": {
    weekdayStart: "09:00",
    weekdayEnd: "17:45",
    saturday: { mode: "worked", start: "09:00", end: "15:30" },
    sunday: { mode: "free" },
  },
  "2027-07-19|2027-08-01": {
    weekdayStart: "07:00",
    weekdayEnd: "15:45",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
  },
  "2027-08-02|2027-08-15": {
    weekdayStart: "10:00",
    weekdayEnd: "18:15",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
  },
}

const isTime = (value) => typeof value === "string" && /^\d{2}:\d{2}$/.test(value)

const applyKnownScheduleDefaults = (block, key) => {
  const defaults = KNOWN_SCHEDULE_DEFAULTS[key]
  if (!defaults) return block

  const weekdayComplete = isTime(block.weekdayStart) && isTime(block.weekdayEnd)
  const saturdayComplete = block.saturday?.mode === "worked"
    && isTime(block.saturday.start)
    && isTime(block.saturday.end)
  const saturday = block.saturday?.mode === "free"
    ? block.saturday
    : saturdayComplete
      ? block.saturday
      : defaults.saturday

  return {
    ...block,
    status: weekdayComplete && saturdayComplete ? block.status : "confirmed",
    weekdayStart: weekdayComplete ? block.weekdayStart : defaults.weekdayStart,
    weekdayEnd: weekdayComplete ? block.weekdayEnd : defaults.weekdayEnd,
    saturday,
    sunday: block.sunday?.mode ? block.sunday : defaults.sunday,
  }
}
export const applyCompensatoryRestRules = (block = {}) => {
  const key = `${block.startDate || ""}|${block.endDate || ""}`
  const completedBlock = applyKnownScheduleDefaults(block, key)
  const knownDates = KNOWN_COMPENSATION_DATES[key] || []
  const compensationDates = [...new Set([...(completedBlock.compensationDates || []), ...knownDates])].sort()
  const sundayWorked = completedBlock.sunday?.mode === "worked"
  const notes = typeof completedBlock.notes === "string"
    ? completedBlock.notes.replace(/Días compensatorios:\s*[^.]+\.\s*/i, "").trim()
    : ""

  return {
    ...completedBlock,
    saturday: sundayWorked
      ? { ...(completedBlock.saturday || {}), mode: "free", start: "", end: "" }
      : completedBlock.saturday,
    compensationDates,
    notes,
  }
}
