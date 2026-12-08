const toFreeSaturday = (row) => ({
  id: row.id,
  date: row.date,
  status: row.status,
  source: row.source,
  notes: row.notes || "",
})

export const listFreeSaturdays = async (client, userId) => {
  const { data, error } = await client.from("free_saturdays").select("*").eq("user_id", userId).order("date")
  if (error) throw error
  return data.map(toFreeSaturday)
}

export const saveFreeSaturday = async (client, userId, item) => {
  const { data, error } = await client.from("free_saturdays").upsert({
    ...(typeof item.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.id) ? { id: item.id } : {}),
    user_id: userId,
    date: item.date,
    status: item.status || "estimated",
    source: item.source || "manual",
    notes: item.notes || "",
  }, { onConflict: "user_id,date" }).select().single()
  if (error) throw error
  return toFreeSaturday(data)
}
