const TIME_PATTERN = /^\d{2}:\d{2}$/
const MODES = new Set(["free", "worked", "pending"])

const normalizeTime = (value) => (
  typeof value === "string" && TIME_PATTERN.test(value) ? value : ""
)

export const normalizeLoadedShiftBlock = (block = {}) => {
  const weekdayStart = normalizeTime(block.weekdayStart)
  const weekdayEnd = normalizeTime(block.weekdayEnd)
  const requestedSaturdayMode = MODES.has(block.saturday?.mode) ? block.saturday.mode : "pending"
  const saturdayStart = normalizeTime(block.saturday?.start)
  const saturdayEnd = normalizeTime(block.saturday?.end)
  const saturdayMode = requestedSaturdayMode === "worked" && (!saturdayStart || !saturdayEnd)
    ? "pending"
    : requestedSaturdayMode
  const status = block.status === "confirmed" && (
    !weekdayStart ||
    !weekdayEnd ||
    (saturdayMode === "worked" && (!saturdayStart || !saturdayEnd))
  ) ? "pending" : block.status === "confirmed" ? "confirmed" : "pending"

  return {
    ...block,
    status,
    weekdayStart,
    weekdayEnd,
    saturday: {
      mode: saturdayMode,
      start: saturdayMode === "worked" ? saturdayStart : "",
      end: saturdayMode === "worked" ? saturdayEnd : "",
    },
  }
}
