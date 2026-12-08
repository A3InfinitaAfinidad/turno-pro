import assert from "node:assert/strict"
import test from "node:test"
import { parseScheduleText } from "../src/services/localScheduleReader.js"

test("extrae períodos con meses en español y horarios AM/PM", () => {
  const periods = parseScheduleText(
    "4 enero al 17 enero 3:30 pm - 11:00 pm Sábado 4:30 pm - 12:00 am\n18 enero al 31 enero 8:00 am - 4:45 pm Domingo 8:00 am - 4:30 pm",
    "Horarios BG.2027.pdf",
  )

  assert.equal(periods.length, 2)
  assert.deepEqual(periods[0], {
    name: "Período 1",
    status: "confirmed",
    startDate: "2027-01-04",
    endDate: "2027-01-17",
    weekdayStart: "15:30",
    weekdayEnd: "23:00",
    saturday: { mode: "worked", start: "16:30", end: "00:00" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "",
  })
  assert.equal(periods[1].sunday.mode, "worked")
})

test("deja pendiente lo que no aparece en el documento", () => {
  const [period] = parseScheduleText("29 marzo al 11 abril", "horario 2027.pdf")

  assert.equal(period.startDate, "2027-03-29")
  assert.equal(period.endDate, "2027-04-11")
  assert.equal(period.status, "pending")
  assert.equal(period.weekdayStart, "")
  assert.equal(period.saturday.mode, "pending")
})

test("interpreta el segundo horario como sábado cuando no dice domingo", () => {
  const [period] = parseScheduleText(
    "1 febrero al 14 febrero 9:00 am - 5:45 pm 9:00 am - 3:30 pm",
    "Horario 2027",
  )

  assert.equal(period.weekdayStart, "09:00")
  assert.equal(period.weekdayEnd, "17:45")
  assert.deepEqual(period.saturday, { mode: "worked", start: "09:00", end: "15:30" })
})

test("asocia dos descansos compensatorios a un período dominical", () => {
  const periods = parseScheduleText(
    "18 enero al 31 enero 8:00 am - 4:45 pm Domingo 8:00 am - 4:30 pm Jueves 21 y Viernes 29 (anotación asociada al periodo 18 enero al 31 enero)",
    "Horario 2027",
  )

  assert.equal(periods.length, 1)
  assert.deepEqual(periods[0].compensationDates, ["2027-01-21", "2027-01-29"])
  assert.equal(periods[0].saturday.mode, "free")
})
