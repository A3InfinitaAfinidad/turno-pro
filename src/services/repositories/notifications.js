const toNotification = (row) => ({
  id: row.id,
  kind: row.kind,
  payload: row.payload || {},
  scheduledFor: row.scheduled_for,
  status: row.status,
  channel: row.channel || "app",
  dedupeKey: row.dedupe_key || "",
  readAt: row.read_at || "",
  error: row.error || "",
  createdAt: row.created_at,
})

export const listNotifications = async (client, userId) => {
  const { data, error } = await client.from("notification_queue").select("*").eq("user_id", userId).eq("channel", "app").eq("status", "sent").order("created_at", { ascending: false }).limit(100)
  if (error) throw error
  return data.map(toNotification)
}

export const saveNotification = async (client, userId, notification) => {
  const { data, error } = await client.from("notification_queue").upsert({
    ...(notification.id ? { id: notification.id } : {}),
    user_id: userId,
    kind: notification.kind,
    payload: notification.payload || {},
    scheduled_for: notification.scheduledFor,
    status: notification.status || "sent",
    channel: notification.channel || "app",
    dedupe_key: notification.dedupeKey || null,
    read_at: notification.readAt || null,
  }, { onConflict: "user_id,dedupe_key" }).select().single()
  if (error) throw error
  return toNotification(data)
}

export const markNotificationRead = async (client, userId, id) => {
  const { error } = await client.from("notification_queue").update({ read_at: new Date().toISOString() }).eq("id", id).eq("user_id", userId)
  if (error) throw error
}
