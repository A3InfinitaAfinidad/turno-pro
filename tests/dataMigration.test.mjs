import assert from "node:assert/strict"
import test from "node:test"
import { APP_DATA_VERSION, migrate } from "../src/services/dataMigration.js"

test("preserva los datos del usuario cuando cambia la versión", () => {
  const existing = {
    appDataVersion: 3,
    profile: { name: "Ana" },
    shiftBlocks: [{ id: "bloque-real", startDate: "2026-01-01", endDate: "2026-01-14" }],
    vacations: [{ id: "vacacion-real", startDate: "2026-08-01", endDate: "2026-08-31" }],
    personalReminders: [{ id: "recordatorio-real", title: "Revisar horario" }],
  }

  const migrated = migrate(existing, existing.appDataVersion)

  assert.equal(migrated.appDataVersion, APP_DATA_VERSION)
  assert.deepEqual(migrated.shiftBlocks[0], {
    id: "bloque-real",
    startDate: "2026-01-01",
    endDate: "2026-01-14",
    saturday: { mode: "free" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "",
  })
  assert.deepEqual(migrated.vacations, existing.vacations)
  assert.deepEqual(migrated.personalReminders, existing.personalReminders)
})

test("agrega defaults sin reemplazar campos existentes", () => {
  const migrated = migrate({
    appDataVersion: 3,
    freeSaturdayPlan: { anchorDate: "2026-06-20", monthsInterval: 3 },
    notificationSettings: { email: "ana@example.com", vacations: true },
  })

  assert.deepEqual(migrated.freeSaturdayPlan, {
    anchorDate: "2026-06-20",
    monthsInterval: 3,
  })
  assert.equal(migrated.notificationSettings.email, "ana@example.com")
  assert.equal(migrated.notificationSettings.vacations, true)
  assert.deepEqual(migrated.shiftBlocks, [])
})
