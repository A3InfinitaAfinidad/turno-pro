import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"

const targetEmail = process.env.SEED_EMPLOYEE_EMAIL || ""

loadEnvFiles([".env.local", ".env"])

const supabaseUrl = getEnv("SUPABASE_URL") || getEnv("VITE_SUPABASE_URL")
const supabaseKey =
  getEnv("SUPABASE_SERVICE_ROLE_KEY") ||
  getEnv("SUPABASE_ANON_KEY") ||
  getEnv("VITE_SUPABASE_ANON_KEY")

if (!supabaseUrl || !supabaseKey) {
  console.error("Faltan credenciales de Supabase.")
  console.error("Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.")
  process.exit(1)
}

const restBaseUrl = `${supabaseUrl.replace(/\/$/, "")}/rest/v1`

async function main() {
  const [profiles, shiftBlocks, vacations, reminders] = await Promise.all([
    select("profiles", { select: "id,email,full_name,organization", ...(targetEmail ? { email: `eq.${targetEmail}` } : {}) }),
    select("shift_blocks", { select: "id,user_id,name,start_date,end_date", order: "start_date.asc" }),
    select("vacations", { select: "id,user_id,label,start_date,end_date", order: "start_date.asc" }),
    select("personal_reminders", { select: "id,user_id,title,due_date", order: "due_date.asc" }),
  ])

  console.log(`✅ Perfiles encontrados: ${profiles.length}`)
  console.log(`✅ Períodos encontrados: ${shiftBlocks.length}`)
  console.log(`✅ Vacaciones encontradas: ${vacations.length}`)
  console.log(`✅ Recordatorios encontrados: ${reminders.length}`)
}

async function select(table, params) {
  const url = new URL(`${restBaseUrl}/${table}`)

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  const response = await fetch(url, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Accept: "application/json",
    },
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`${table}: ${response.status} ${response.statusText}\n${body}`)
  }

  return response.json()
}

function loadEnvFiles(files) {
  for (const file of files) {
    const envPath = resolve(file)

    if (!existsSync(envPath)) {
      continue
    }

    const lines = readFileSync(envPath, "utf8").split(/\r?\n/)

    for (const line of lines) {
      const trimmed = line.trim()

      if (!trimmed || trimmed.startsWith("#")) {
        continue
      }

      const separatorIndex = line.indexOf("=")

      if (separatorIndex === -1) {
        continue
      }

      const key = line.slice(0, separatorIndex).trim()
      const value = unquote(line.slice(separatorIndex + 1).trim())

      if (!process.env[key]) {
        process.env[key] = value
      }
    }
  }
}

function unquote(value) {
  const quote = value[0]

  if ((quote === '"' || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1)
  }

  return value
}

function getEnv(key) {
  return process.env[key]?.trim()
}

main().catch((error) => {
  console.error("No se pudo validar Supabase.")
  console.error(error.message)
  process.exit(1)
})
