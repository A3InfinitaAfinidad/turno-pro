import assert from "node:assert/strict"
import test from "node:test"
import { getVacationStats } from "../src/utils/date.js"

test("calcula duración y estado de las vacaciones de agosto", () => {
  const stats = getVacationStats(
    { startDate: "2027-08-02", endDate: "2027-08-31" },
    "2026-12-04",
  )

  assert.equal(stats.status, "upcoming")
  assert.equal(stats.calendarDays, 30)
  assert.equal(stats.businessDays, 22)
})
