import assert from "node:assert/strict"
import test from "node:test"
import { validateShiftBlock } from "../src/schemas/appSchemas.js"
import { normalizeLoadedShiftBlock } from "../src/utils/shiftBlockNormalization.js"

const baseBlock = {
  name: "Período de prueba",
  status: "confirmed",
  startDate: "2027-01-01",
  endDate: "2027-01-14",
  weekdayStart: "08:00",
  weekdayEnd: "16:45",
  saturday: { mode: "free", start: "", end: "" },
  sunday: { mode: "free" },
  compensationDates: [],
  notes: "",
}

test("valida un período con horario correcto", () => {
  assert.equal(validateShiftBlock(baseBlock).weekdayStart, "08:00")
})

test("rechaza rangos de fechas invertidos", () => {
  assert.throws(() => validateShiftBlock({ ...baseBlock, startDate: "2027-01-15" }), /fecha de inicio/i)
})

test("rechaza una salida anterior a la entrada", () => {
  assert.throws(() => validateShiftBlock({ ...baseBlock, weekdayEnd: "07:00" }), /salida L-V/i)
})

test("acepta una jornada de sábado que termina a medianoche", () => {
  const block = validateShiftBlock({
    ...baseBlock,
    saturday: { mode: "worked", start: "16:30", end: "00:00" },
  })

  assert.equal(block.saturday.end, "00:00")
})

test("convierte horarios heredados inválidos en un período pendiente", () => {
  const block = normalizeLoadedShiftBlock({
    ...baseBlock,
    weekdayStart: "string",
    weekdayEnd: "string",
    saturday: { mode: "worked", start: "string", end: "string" },
  })

  assert.equal(block.status, "pending")
  assert.equal(block.weekdayStart, "")
  assert.deepEqual(block.saturday, { mode: "pending", start: "", end: "" })
  assert.doesNotThrow(() => validateShiftBlock(block))
})
