import { notificationSettingsSchema, profileSchema } from "../../schemas/appSchemas"

export const loadSettings = async (client, userId, fallbackProfile) => {
  const [{ data: profile, error: profileError }, { data: settings, error: settingsError }, { data: saturday, error: saturdayError }] = await Promise.all([
    client.from("profiles").select("*").eq("id", userId).maybeSingle(),
    client.from("notification_settings").select("*").eq("user_id", userId).maybeSingle(),
    client.from("free_saturday_rules").select("*").eq("user_id", userId).eq("is_active", true).maybeSingle(),
  ])
  if (profileError) throw profileError
  if (settingsError) throw settingsError
  if (saturdayError) throw saturdayError

  return {
    profile: profile
      ? { name: profile.full_name || "", organization: profile.organization || "", email: profile.email || "" }
      : fallbackProfile,
    notificationSettings: settings
      ? {
          email: settings.email || "",
          shiftChanges: settings.shift_changes,
          weekends: settings.weekends,
          vacations: settings.vacations,
          personal: settings.personal,
        }
      : undefined,
    freeSaturdayPlan: saturday
      ? {
          id: saturday.id,
          anchorDate: saturday.anchor_date,
          monthsInterval: saturday.months_interval,
          estimatedUntil: saturday.estimated_until,
          notes: saturday.notes || "",
        }
      : undefined,
  }
}

export const saveSettings = async (client, userId, data) => {
  const profile = profileSchema.parse(data.profile)
  const settings = notificationSettingsSchema.parse(data.notificationSettings)

  const { error: profileError } = await client.from("profiles").upsert({
    id: userId,
    email: profile.email || null,
    full_name: profile.name,
    organization: profile.organization,
  })
  if (profileError) throw profileError

  const { error: settingsError } = await client.from("notification_settings").upsert({
    user_id: userId,
    email: settings.email || null,
    shift_changes: settings.shiftChanges,
    weekends: settings.weekends,
    vacations: settings.vacations,
    personal: settings.personal,
  })
  if (settingsError) throw settingsError

  if (data.freeSaturdayPlan) {
    const { error: saturdayError } = await client.from("free_saturday_rules").upsert({
      id: data.freeSaturdayPlan.id,
      user_id: userId,
      anchor_date: data.freeSaturdayPlan.anchorDate,
      months_interval: data.freeSaturdayPlan.monthsInterval,
      estimated_until: data.freeSaturdayPlan.estimatedUntil || null,
      notes: data.freeSaturdayPlan.notes || "",
      is_active: true,
    })
    if (saturdayError) throw saturdayError
  }
}
