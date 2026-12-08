import { reminderSchema } from "../../schemas/appSchemas"

const toRow = (reminder, userId) => ({
  ...(typeof reminder.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reminder.id)
    ? { id: reminder.id }
    : {}),
  user_id: userId,
  title: reminder.title,
  due_date: reminder.dueDate || null,
  category: reminder.category,
  priority: reminder.priority,
  done: reminder.done,
  due_time: reminder.dueTime || null,
  lead_minutes: Number(reminder.leadMinutes || 0),
  channels: reminder.channels || ["app"],
  recurrence: reminder.recurrence || "none",
})

const toReminder = (row) => ({
  id: row.id,
  title: row.title,
  dueDate: row.due_date || "",
  category: row.category,
  priority: row.priority,
  done: row.done,
  dueTime: row.due_time || "",
  leadMinutes: row.lead_minutes || 0,
  channels: row.channels || ["app"],
  recurrence: row.recurrence || "none",
})

export const listReminders = async (client, userId) => {
  const { data, error } = await client.from("personal_reminders").select("*").eq("user_id", userId).order("due_date")
  if (error) throw error
  return data.map(toReminder)
}

export const saveReminder = async (client, userId, reminder) => {
  const validated = reminderSchema.parse(reminder)
  const { data, error } = await client.from("personal_reminders").upsert(toRow(validated, userId)).select().single()
  if (error) throw error
  return toReminder(data)
}

export const deleteReminder = async (client, userId, reminderId) => {
  const { error } = await client.from("personal_reminders").delete().eq("id", reminderId).eq("user_id", userId)
  if (error) throw error
}
