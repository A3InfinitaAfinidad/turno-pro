import { validateShiftBlock } from "../../schemas/appSchemas"
import { normalizeLoadedShiftBlock } from "../../utils/shiftBlockNormalization"

const toRow = (block, userId) => ({
  ...(typeof block.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(block.id)
    ? { id: block.id }
    : {}),
  user_id: userId,
  name: block.name,
  status: block.status,
  start_date: block.startDate,
  end_date: block.endDate,
  weekday_start: block.weekdayStart || null,
  weekday_end: block.weekdayEnd || null,
  saturday_mode: block.saturday.mode,
  saturday_start: block.saturday.start || null,
  saturday_end: block.saturday.end || null,
  sunday_mode: block.sunday.mode,
  notes: block.notes || "",
})

const toBlock = (row, compensationDates = []) => normalizeLoadedShiftBlock({
  id: row.id,
  name: row.name,
  status: row.status,
  startDate: row.start_date,
  endDate: row.end_date,
  weekdayStart: row.weekday_start || "",
  weekdayEnd: row.weekday_end || "",
  saturday: {
    mode: row.saturday_mode,
    start: row.saturday_start || "",
    end: row.saturday_end || "",
  },
  sunday: { mode: row.sunday_mode },
  compensationDates,
  notes: row.notes || "",
})

export const listShiftBlocks = async (client, userId) => {
  const { data: rows, error } = await client
    .from("shift_blocks")
    .select("*")
    .eq("user_id", userId)
    .order("start_date", { ascending: true })
  if (error) throw error

  const ids = rows.map((row) => row.id)
  const { data: compensationRows, error: compensationError } = ids.length
    ? await client.from("compensation_dates").select("shift_block_id,date").in("shift_block_id", ids)
    : { data: [], error: null }
  if (compensationError) throw compensationError

  return rows.map((row) => toBlock(
    row,
    compensationRows.filter((item) => item.shift_block_id === row.id).map((item) => item.date),
  ))
}

export const saveShiftBlock = async (client, userId, block) => {
  const validated = validateShiftBlock(block)
  const row = toRow(validated, userId)
  const { data, error } = await client.from("shift_blocks").upsert(row).select().single()
  if (error) throw error

  await client.from("compensation_dates").delete().eq("shift_block_id", data.id)
  if (validated.compensationDates.length) {
    const { error: datesError } = await client.from("compensation_dates").insert(
      validated.compensationDates.map((date) => ({ shift_block_id: data.id, user_id: userId, date })),
    )
    if (datesError) throw datesError
  }

  return toBlock(data, validated.compensationDates)
}

export const deleteShiftBlock = async (client, userId, blockId) => {
  const { error } = await client.from("shift_blocks").delete().eq("id", blockId).eq("user_id", userId)
  if (error) throw error
}
