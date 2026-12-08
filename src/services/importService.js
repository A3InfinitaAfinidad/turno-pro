import { supabase } from "./supabaseClient"
export { IMPORT_LIMITS, validateImportFile } from "./importValidation"

const requireClient = () => {
  if (!supabase) throw new Error("Supabase no está configurado para importar horarios.")
  return supabase
}

export const createImportJob = async (file) => {
  const client = requireClient()
  const { data: authData, error: authError } = await client.auth.getUser()
  if (authError || !authData.user) throw new Error("Debes iniciar sesión para importar un horario.")
  const userId = authData.user.id
  const jobId = crypto.randomUUID()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
  const filePath = `${userId}/${jobId}/${safeName}`

  const { error: uploadError } = await client.storage.from("schedule-imports").upload(filePath, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || "application/octet-stream",
  })
  if (uploadError) throw uploadError

  const { data, error } = await client.from("import_jobs").insert({
    id: jobId,
    user_id: userId,
    file_path: filePath,
    original_name: file.name,
    mime: file.type || "application/octet-stream",
    file_size: file.size,
    status: "uploaded",
  }).select().single()
  if (error) {
    await client.storage.from("schedule-imports").remove([filePath])
    throw error
  }
  return data
}

export const processImportJob = async (jobId) => {
  const client = requireClient()
  const { data, error } = await client.functions.invoke("process-schedule-import", {
    body: { import_job_id: jobId },
  })
  if (error) throw error
  return data
}

export const loadImportJob = async (jobId) => {
  const client = requireClient()
  const { data, error } = await client.from("import_jobs").select("*").eq("id", jobId).single()
  if (error) throw error
  return data
}

export const updateImportJobStatus = async (jobId, status) => {
  const client = requireClient()
  const { error } = await client.from("import_jobs").update({
    status,
    ...(status === "confirmed" ? { confirmed_at: new Date().toISOString() } : {}),
  }).eq("id", jobId)
  if (error) throw error
}
