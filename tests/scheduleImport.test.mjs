import assert from "node:assert/strict"
import test from "node:test"
import { normalizeExtractedPeriod, rangesOverlap } from "../src/services/scheduleImportFormat.js"
import { IMPORT_LIMITS, validateImportFile } from "../src/services/importValidation.js"

test("normaliza períodos extraídos sin inventar horas", () => {
  const period = normalizeExtractedPeriod({ name: "Período 1", startDate: "2027-01-04", endDate: "2027-01-17" }, 0)
  assert.equal(period.name, "Período 1")
  assert.equal(period.weekdayStart, "")
  assert.equal(period.status, "pending")
  assert.equal(period.saturday.mode, "pending")
})

test("detecta conflictos por rango de fechas", () => {
  assert.equal(rangesOverlap({ startDate: "2027-01-10", endDate: "2027-01-20" }, { startDate: "2027-01-15", endDate: "2027-01-25" }), true)
  assert.equal(rangesOverlap({ startDate: "2027-01-01", endDate: "2027-01-09" }, { startDate: "2027-01-10", endDate: "2027-01-20" }), false)
})

test("rechaza archivos demasiado grandes", () => {
  assert.throws(() => validateImportFile({ name: "horario.pdf", type: "application/pdf", size: IMPORT_LIMITS.maxBytes + 1 }), /10 MB/i)
})
