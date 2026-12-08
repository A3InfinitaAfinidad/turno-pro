import { vacationSchema, validateDateRange } from "../../schemas/appSchemas"

const toRow = (vacation, userId) => ({
  ...(typeof vacation.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(vacation.id)
    ? { id: vacation.id }
    : {}),
  user_id: userId,
  label: vacation.label,
  start_date: vacation.startDate,
  end_date: vacation.endDate,
  reminders: vacation.reminders || [],
  notes: vacation.notes || "",
})

const toVacation = (row) => ({
  id: row.id,
  label: row.label,
  startDate: row.start_date,
  endDate: row.end_date,
  reminders: row.reminders || [],
  notes: row.notes || "",
})

export const listVacations = async (client, userId) => {
  const { data, error } = await client.from("vacations").select("*").eq("user_id", userId).order("start_date")
  if (error) throw error
  return data.map(toVacation)
}

export const saveVacation = async (client, userId, vacation) => {
  const validated = vacationSchema.parse(vacation)
  validateDateRange(validated.startDate, validated.endDate)
  const { data, error } = await client.from("vacations").upsert(toRow(validated, userId)).select().single()
  if (error) throw error
  return toVacation(data)
}

export const deleteVacation = async (client, userId, vacationId) => {
  const { error } = await client.from("vacations").delete().eq("id", vacationId).eq("user_id", userId)
  if (error) throw error
}
