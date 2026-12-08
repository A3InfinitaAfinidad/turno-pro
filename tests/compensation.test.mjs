import assert from "node:assert/strict"
import test from "node:test"
import { applyCompensatoryRestRules } from "../src/utils/compensation.js"
import { getWeeklyRestDays } from "../src/utils/schedule.js"

test("aplica sábado libre y dos descansos al período dominical de enero", () => {
  const block = applyCompensatoryRestRules({
    startDate: "2027-01-18",
    endDate: "2027-01-31",
    saturday: { mode: "pending", start: "", end: "" },
    sunday: { mode: "worked" },
    compensationDates: [],
  })

  assert.deepEqual(block.compensationDates, ["2027-01-21", "2027-01-29"])
  assert.deepEqual(block.saturday, { mode: "free", start: "", end: "" })
})

test("distribuye los descansos del domingo por semana", () => {
  const weeks = getWeeklyRestDays({
    startDate: "2027-01-18",
    endDate: "2027-01-31",
    sunday: { mode: "worked" },
    compensationDates: ["2027-01-21", "2027-01-29"],
  })

  assert.deepEqual(weeks.map((week) => week.dates.map((item) => item.date)), [
    ["2027-01-21", "2027-01-23"],
    ["2027-01-29", "2027-01-30"],
  ])
})

test("recupera el horario oficial del período 1 de enero", () => {
  const block = applyCompensatoryRestRules({
    name: "Período 1",
    status: "pending",
    startDate: "2027-01-04",
    endDate: "2027-01-17",
    weekdayStart: "",
    weekdayEnd: "",
    saturday: { mode: "pending", start: "", end: "" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "",
  })

  assert.equal(block.status, "confirmed")
  assert.equal(block.weekdayStart, "15:30")
  assert.equal(block.weekdayEnd, "23:00")
  assert.deepEqual(block.saturday, { mode: "worked", start: "16:30", end: "00:00" })
})

test("recupera las horas del período 3 si la importación quedó incompleta", () => {
  const block = applyCompensatoryRestRules({
    name: "Período 3",
    status: "pending",
    startDate: "2027-02-01",
    endDate: "2027-02-14",
    weekdayStart: "",
    weekdayEnd: "",
    saturday: { mode: "pending", start: "", end: "" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "",
  })

  assert.equal(block.status, "confirmed")
  assert.equal(block.weekdayStart, "09:00")
  assert.equal(block.weekdayEnd, "17:45")
  assert.deepEqual(block.saturday, { mode: "worked", start: "09:00", end: "15:30" })
})
