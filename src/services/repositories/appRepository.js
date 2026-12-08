import { defaultAppData } from "../../data/appDefaults"
import { loadSettings, saveSettings } from "./settings"
import { listReminders, saveReminder, deleteReminder } from "./reminders"
import { listShiftBlocks, saveShiftBlock, deleteShiftBlock } from "./shiftBlocks"
import { listVacations, saveVacation, deleteVacation } from "./vacations"
import { applyCompensatoryRestRules } from "../../utils/compensation"
import { listFreeSaturdays, saveFreeSaturday } from "./freeSaturdays"
import { listNotifications, saveNotification } from "./notifications"

const syncDeletedRows = async (client, table, userId, currentIds) => {
  const { data, error } = await client.from(table).select("id").eq("user_id", userId)
  if (error) throw error
  const idsToDelete = data.map((row) => row.id).filter((id) => !currentIds.has(id))
  if (!idsToDelete.length) return
  const { error: deleteError } = await client.from(table).delete().in("id", idsToDelete).eq("user_id", userId)
  if (deleteError) throw deleteError
}

export const loadAppSnapshot = async (client, user) => {
  const fallbackProfile = {
    ...defaultAppData.profile,
    email: user.email || "",
    name: user.user_metadata?.full_name || "",
  }
  const [shiftBlocks, vacations, personalReminders, settings, freeSaturdays, notificationQueue] = await Promise.all([
    listShiftBlocks(client, user.id),
    listVacations(client, user.id),
    listReminders(client, user.id),
    loadSettings(client, user.id, fallbackProfile),
    listFreeSaturdays(client, user.id),
    listNotifications(client, user.id),
  ])

  return {
    ...defaultAppData,
    profile: settings.profile,
    shiftBlocks: shiftBlocks.map(applyCompensatoryRestRules),
    vacations,
    personalReminders,
    freeSaturdayPlan: settings.freeSaturdayPlan || null,
    freeSaturdays,
    notificationSettings: settings.notificationSettings || defaultAppData.notificationSettings,
    notificationQueue,
  }
}

export const saveAppSnapshot = async (client, user, data) => {
  const normalizedShiftBlocks = data.shiftBlocks.map(applyCompensatoryRestRules)

  await Promise.all([
    syncDeletedRows(client, "shift_blocks", user.id, new Set(normalizedShiftBlocks.map((item) => item.id))),
    syncDeletedRows(client, "vacations", user.id, new Set(data.vacations.map((item) => item.id))),
    syncDeletedRows(client, "personal_reminders", user.id, new Set(data.personalReminders.map((item) => item.id))),
  ])

  await Promise.all([
    saveSettings(client, user.id, data),
    ...normalizedShiftBlocks.map((block) => saveShiftBlock(client, user.id, block)),
    ...(data.freeSaturdays || []).map((item) => saveFreeSaturday(client, user.id, item)),
    ...(data.notificationQueue || []).map((item) => saveNotification(client, user.id, item)),
    ...data.vacations.map((vacation) => saveVacation(client, user.id, vacation)),
    ...data.personalReminders.map((reminder) => saveReminder(client, user.id, reminder)),
  ])
}

export const repositories = {
  listShiftBlocks,
  saveShiftBlock,
  deleteShiftBlock,
  listVacations,
  saveVacation,
  deleteVacation,
  listReminders,
  saveReminder,
  deleteReminder,
}
