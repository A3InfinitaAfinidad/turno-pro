import { defaultAppData } from "../data/appDefaults.js"
import { applyCompensatoryRestRules } from "../utils/compensation.js"

export const APP_DATA_VERSION = defaultAppData.appDataVersion

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value)

const clone = (value) => JSON.parse(JSON.stringify(value))

const normalizeShiftBlock = (block) => applyCompensatoryRestRules({
  ...block,
  saturday: {
    mode: "free",
    ...(isRecord(block.saturday) ? block.saturday : {}),
  },
  sunday: {
    mode: "free",
    ...(isRecord(block.sunday) ? block.sunday : {}),
  },
  compensationDates: Array.isArray(block.compensationDates) ? block.compensationDates : [],
  notes: typeof block.notes === "string" ? block.notes : "",
})

// Migrations are additive: existing user records always win over defaults.
export const migrate = (data = {}, fromVersion = data?.appDataVersion ?? 1) => {
  const source = isRecord(data) ? data : {}
  const sourceVersion = Number(fromVersion) || 1
  const shiftBlocks = Array.isArray(source.shiftBlocks)
    ? source.shiftBlocks.filter(isRecord).map(normalizeShiftBlock)
    : []

  const migrated = {
    ...clone(defaultAppData),
    ...source,
    appDataVersion: APP_DATA_VERSION,
    profile: {
      ...defaultAppData.profile,
      ...(isRecord(source.profile) ? source.profile : {}),
    },
    shiftBlocks,
    vacations: Array.isArray(source.vacations) ? source.vacations : [],
    freeSaturdayPlan: isRecord(source.freeSaturdayPlan) ? source.freeSaturdayPlan : null,
    freeSaturdays: Array.isArray(source.freeSaturdays) ? source.freeSaturdays : [],
    personalReminders: Array.isArray(source.personalReminders) ? source.personalReminders : [],
    notificationQueue: Array.isArray(source.notificationQueue) ? source.notificationQueue : [],
    notificationSettings: {
      ...defaultAppData.notificationSettings,
      ...(isRecord(source.notificationSettings) ? source.notificationSettings : {}),
    },
  }

  if (sourceVersion < APP_DATA_VERSION) {
    return migrated
  }

  return migrated
}
