import test from "node:test"
import assert from "node:assert/strict"
import { createClient } from "@supabase/supabase-js"

const config = {
  url: process.env.SUPABASE_TEST_URL || process.env.VITE_SUPABASE_URL,
  anonKey: process.env.SUPABASE_TEST_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY,
  emailA: process.env.SUPABASE_TEST_EMAIL_A,
  passwordA: process.env.SUPABASE_TEST_PASSWORD_A,
  emailB: process.env.SUPABASE_TEST_EMAIL_B,
  passwordB: process.env.SUPABASE_TEST_PASSWORD_B,
}

const missing = Object.entries(config).filter(([, value]) => !value).map(([key]) => key)

const login = async (email, password) => {
  const client = createClient(config.url, config.anonKey, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw new Error(`No se pudo iniciar sesión en la cuenta de prueba: ${error.message}`)
  return { client, user: data.user }
}

test("RLS aísla dos cuentas en tablas privadas y Storage", { skip: missing.length ? `Omitido: faltan variables ${missing.join(", ")}` : false }, async () => {
  const accountA = await login(config.emailA, config.passwordA)
  const accountB = await login(config.emailB, config.passwordB)
  const privateTables = [
    ["profiles", "id"],
    ["memberships", "user_id"],
    ["shift_blocks", "user_id"],
    ["compensation_dates", "user_id"],
    ["vacations", "user_id"],
    ["personal_reminders", "user_id"],
    ["free_saturday_rules", "user_id"],
    ["notification_settings", "user_id"],
    ["notification_queue", "user_id"],
    ["audit_log", "user_id"],
    ["import_jobs", "user_id"],
  ]

  for (const [table, userColumn] of privateTables) {
    const { data, error } = await accountB.client.from(table).select("id").eq(userColumn, accountA.user.id)
    assert.ifError(error)
    assert.equal(data.length, 0, `La cuenta B pudo leer datos de A en ${table}`)
  }

  const marker = `rls-test-${Date.now()}`
  const { data: ownRow, error: ownInsertError } = await accountA.client
    .from("personal_reminders")
    .insert({ user_id: accountA.user.id, title: marker, category: "RLS", priority: "baja" })
    .select("id")
    .single()
  assert.ifError(ownInsertError)

  const crossInsert = await accountB.client
    .from("personal_reminders")
    .insert({ user_id: accountA.user.id, title: `${marker}-cross`, category: "RLS", priority: "baja" })
  assert.ok(crossInsert.error || !crossInsert.data?.length, "La cuenta B pudo insertar datos como A")

  const crossUpdate = await accountB.client
    .from("personal_reminders")
    .update({ title: `${marker}-updated` })
    .eq("id", ownRow.id)
    .select("id")
  assert.ok(crossUpdate.error || !crossUpdate.data?.length, "La cuenta B pudo actualizar datos de A")

  const crossDelete = await accountB.client
    .from("personal_reminders")
    .delete()
    .eq("id", ownRow.id)
    .select("id")
  assert.ok(crossDelete.error || !crossDelete.data?.length, "La cuenta B pudo borrar datos de A")

  const storageList = await accountB.client.storage.from("schedule-imports").list(accountA.user.id)
  assert.ifError(storageList.error)
  assert.equal(storageList.data.length, 0, "La cuenta B pudo listar Storage de A")

  await accountA.client.from("personal_reminders").delete().eq("id", ownRow.id).eq("user_id", accountA.user.id)
})
