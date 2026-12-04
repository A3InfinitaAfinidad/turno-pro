import { createClient } from "npm:@supabase/supabase-js@2"

const corsHeaders = { "access-control-allow-origin": "*", "content-type": "application/json" }
const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)

const localDate = (date: Date, timeZone = "America/Panama") => new Intl.DateTimeFormat("en-CA", {
  timeZone, year: "numeric", month: "2-digit", day: "2-digit",
}).format(date)

const addNotification = async ({ userId, kind, payload, scheduledFor, channel, dedupeKey }) => {
  const { error } = await supabase.from("notification_queue").upsert({
    user_id: userId,
    kind,
    payload,
    scheduled_for: scheduledFor,
    status: channel === "app" && scheduledFor <= new Date().toISOString() ? "sent" : "pending",
    channel,
    dedupe_key: dedupeKey,
  }, { onConflict: "user_id,dedupe_key" })
  if (error) throw error
}

Deno.serve(async (request) => {
  if (request.method !== "POST" || request.headers.get("x-turnopro-cron-secret") !== Deno.env.get("TURNOPRO_CRON_SECRET")) {
    return new Response(JSON.stringify({ error: "No autorizado" }), { status: 401, headers: corsHeaders })
  }

  const now = new Date()
  const { data: profiles, error: profilesError } = await supabase.from("profiles").select("id,timezone")
  if (profilesError) return new Response(JSON.stringify({ error: profilesError.message }), { status: 500, headers: corsHeaders })

  let created = 0
  for (const profile of profiles || []) {
    const today = localDate(now, profile.timezone || "America/Panama")
    const tomorrow = localDate(new Date(now.getTime() + 24 * 60 * 60 * 1000), profile.timezone || "America/Panama")
    const [{ data: settings }, { data: reminders }, { data: vacations }, { data: freeSaturdays }] = await Promise.all([
      supabase.from("notification_settings").select("*").eq("user_id", profile.id).maybeSingle(),
      supabase.from("personal_reminders").select("*").eq("user_id", profile.id).eq("done", false).lte("due_date", tomorrow),
      supabase.from("vacations").select("*").eq("user_id", profile.id),
      supabase.from("free_saturdays").select("*").eq("user_id", profile.id).in("status", ["confirmed", "estimated"]),
    ])

    if (settings?.personal) {
      for (const reminder of reminders || []) {
        if (!reminder.due_date) continue
        const payload = { title: reminder.title, message: `Recordatorio personal para ${reminder.due_date}.`, to_email: settings.email }
        const dueTime = reminder.due_time || "09:00"
        const dueAt = new Date(`${reminder.due_date}T${dueTime}:00-05:00`)
        const schedule = new Date(dueAt.getTime() - Number(reminder.lead_minutes || 0) * 60000).toISOString()
        const channels = reminder.channels || ["app"]
        if (channels.includes("app")) {
          await addNotification({ userId: profile.id, kind: "personal_reminder", payload, scheduledFor: schedule, channel: "app", dedupeKey: `personal:app:${reminder.id}:${reminder.due_date}` })
          created += 1
        }
        if (channels.includes("email") && settings.email) {
          await addNotification({ userId: profile.id, kind: "personal_reminder", payload, scheduledFor: schedule, channel: "email", dedupeKey: `personal:email:${reminder.id}:${reminder.due_date}` })
          created += 1
        }
      }
    }

    if (settings?.weekends) {
      for (const saturday of freeSaturdays || []) {
        const daysUntil = Math.round((new Date(`${saturday.date}T09:00:00-05:00`).getTime() - new Date(`${today}T09:00:00-05:00`).getTime()) / 86400000)
        if (![1, 7].includes(daysUntil)) continue
        const payload = { title: `Sábado libre ${saturday.status === "estimated" ? "estimado" : "confirmado"}`, message: `Tu próximo sábado libre es el ${saturday.date}.`, to_email: settings.email }
        const schedule = new Date(`${today}T09:00:00-05:00`).toISOString()
        await addNotification({ userId: profile.id, kind: "free_saturday", payload, scheduledFor: schedule, channel: "app", dedupeKey: `saturday:app:${saturday.date}:${daysUntil}` })
        if (settings.email) await addNotification({ userId: profile.id, kind: "free_saturday", payload, scheduledFor: schedule, channel: "email", dedupeKey: `saturday:email:${saturday.date}:${daysUntil}` })
        created += 1
      }
    }

    if (settings?.vacations) {
      for (const vacation of vacations || []) {
        const start = new Date(`${vacation.start_date}T09:00:00-05:00`)
        const daysUntil = Math.round((start.getTime() - new Date(`${today}T09:00:00-05:00`).getTime()) / 86400000)
        const remindersForVacation = Array.isArray(vacation.reminders) ? vacation.reminders : [30, 7, 1]
        if (!remindersForVacation.includes(daysUntil)) continue
        const payload = { title: "Próximas vacaciones", message: `Tus vacaciones comienzan el ${vacation.start_date}.`, to_email: settings.email }
        const schedule = new Date(`${today}T09:00:00-05:00`).toISOString()
        await addNotification({ userId: profile.id, kind: "vacation", payload, scheduledFor: schedule, channel: "app", dedupeKey: `vacation:app:${vacation.id}:${daysUntil}` })
        if (settings.email) await addNotification({ userId: profile.id, kind: "vacation", payload, scheduledFor: schedule, channel: "email", dedupeKey: `vacation:email:${vacation.id}:${daysUntil}` })
        created += 1
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, created }), { headers: corsHeaders })
})
