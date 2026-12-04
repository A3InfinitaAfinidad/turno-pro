import test from "node:test"
import assert from "node:assert/strict"
import { deriveConfirmedFreeSaturdays, ensureProjectedFreeSaturday, getSaturdaysInRange, projectNextFreeSaturday } from "../src/utils/freeSaturdays.js"

test("proyecta un sábado cercano al mismo día tres meses después", () => {
  const projected = projectNextFreeSaturday("2026-11-28", 3)
  assert.equal(projected.status, "estimated")
  assert.equal(projected.source, "projected")
  assert.equal(new Date(`${projected.date}T12:00:00`).getDay(), 6)
})

test("maneja cambio de año y febrero sin salir del calendario", () => {
  const projected = projectNextFreeSaturday("2026-12-26", 3)
  assert.equal(projected.date, "2027-03-27")
})

test("encuentra los sábados dentro de un período de dos semanas", () => {
  assert.deepEqual(getSaturdaysInRange("2027-01-18", "2027-01-31"), ["2027-01-23", "2027-01-30"])
})

test("deriva sábados confirmados de un período con sábado libre", () => {
  const result = deriveConfirmedFreeSaturdays([{
    name: "Período dominical",
    startDate: "2027-01-18",
    endDate: "2027-01-31",
    saturday: { mode: "free" },
  }])
  assert.deepEqual(result.map((item) => item.date), ["2027-01-23", "2027-01-30"])
  assert.ok(result.every((item) => item.status === "confirmed"))
})

test("agrega una proyección estimada después del último sábado confirmado", () => {
  const result = ensureProjectedFreeSaturday([{ date: "2026-11-28", status: "confirmed", source: "manual" }], 3)
  assert.equal(result.at(-1).status, "estimated")
  assert.equal(result.at(-1).date, "2027-02-27")
})
