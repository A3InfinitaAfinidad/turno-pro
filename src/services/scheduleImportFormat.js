export const emptyImportedPeriod = {
  name: "Período importado",
  status: "pending",
  startDate: "",
  endDate: "",
  weekdayStart: "",
  weekdayEnd: "",
  saturday: { mode: "pending", start: "", end: "" },
  sunday: { mode: "free" },
  compensationDates: [],
  notes: "",
}

export const normalizeExtractedPeriod = (period = {}, index = 0) => ({
  ...emptyImportedPeriod,
  ...period,
  name: period.name || `Período importado ${index + 1}`,
  status: period.status === "confirmed" ? "confirmed" : "pending",
  startDate: period.startDate || "",
  endDate: period.endDate || "",
  weekdayStart: period.weekdayStart || "",
  weekdayEnd: period.weekdayEnd || "",
  saturday: { ...emptyImportedPeriod.saturday, ...(period.saturday || {}), start: period.saturday?.start || "", end: period.saturday?.end || "" },
  sunday: { ...emptyImportedPeriod.sunday, ...(period.sunday || {}) },
  compensationDates: Array.isArray(period.compensationDates) ? period.compensationDates : [],
  notes: period.notes || "",
})

export const rangesOverlap = (left, right) => Boolean(
  left.startDate && left.endDate && right.startDate && right.endDate
  && left.startDate <= right.endDate
  && right.startDate <= left.endDate,
)
