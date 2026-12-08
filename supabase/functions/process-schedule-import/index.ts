import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
)

const anthropicUrl = "https://api.anthropic.com/v1/messages"
const model = Deno.env.get("ANTHROPIC_VISION_MODEL")

const extractionSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    periods: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          status: { type: "string", enum: ["confirmed", "pending"] },
          startDate: { type: ["string", "null"] },
          endDate: { type: ["string", "null"] },
          weekdayStart: { type: ["string", "null"] },
          weekdayEnd: { type: ["string", "null"] },
          saturday: {
            type: "object",
            additionalProperties: false,
            properties: {
              mode: { type: "string", enum: ["free", "worked", "pending"] },
              start: { type: ["string", "null"] },
              end: { type: ["string", "null"] },
            },
            required: ["mode", "start", "end"],
          },
          sunday: {
            type: "object",
            additionalProperties: false,
            properties: { mode: { type: "string", enum: ["free", "worked"] } },
            required: ["mode"],
          },
          compensationDates: { type: "array", items: { type: "string" } },
          notes: { type: "string" },
        },
        required: ["name", "status", "startDate", "endDate", "weekdayStart", "weekdayEnd", "saturday", "sunday", "compensationDates", "notes"],
      },
    },
    confidence: { type: "object" },
  },
  required: ["periods", "confidence"],
}

const instruction = `Extrae los períodos laborales del documento. Devuelve únicamente JSON válido con este esquema: ${JSON.stringify(extractionSchema)}.
No inventes datos. Si una fecha u hora no es legible usa null y status pending. Usa fechas ISO YYYY-MM-DD y horas 24h HH:mm. Infiere el año solo si el documento lo hace evidente; si no, usa null y baja confianza. Detecta lunes a viernes, sábado, domingo y días compensatorios. Incluye confidence por campo.`

const toBase64 = (bytes: Uint8Array) => {
  let binary = ""
  const chunkSize = 0x8000
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
  }
  return btoa(binary)
}

const getDocumentBlock = (bytes: Uint8Array, mime: string) => ({
  type: mime === "application/pdf" ? "document" : "image",
  source: { type: "base64", media_type: mime, data: toBase64(bytes) },
})

const extractJson = (text: string) => {
  const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim()
  return JSON.parse(cleaned)
}

Deno.serve(async (request) => {
  let jobId = ""
  try {
    const authorization = request.headers.get("Authorization")
    if (!authorization?.startsWith("Bearer ")) throw new Error("Sesión requerida.")
    const token = authorization.slice("Bearer ".length)
    const { data: authData, error: authError } = await supabase.auth.getUser(token)
    if (authError || !authData.user) throw new Error("Sesión no válida.")

    const body = await request.json()
    jobId = body.import_job_id
    if (!jobId) throw new Error("Falta import_job_id.")

    const { data: job, error: jobError } = await supabase.from("import_jobs").select("*").eq("id", jobId).single()
    if (jobError) throw jobError
    if (job.user_id !== authData.user.id) throw new Error("No tienes acceso a este trabajo de importación.")
    if (!model || !Deno.env.get("ANTHROPIC_API_KEY")) throw new Error("La función de extracción no está configurada.")
    await supabase.from("import_jobs").update({ status: "processing", error: null }).eq("id", jobId)

    const { data: file, error: fileError } = await supabase.storage.from("schedule-imports").download(job.file_path)
    if (fileError) throw fileError
    const bytes = new Uint8Array(await file.arrayBuffer())
    const response = await fetch(anthropicUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 5000,
        messages: [{ role: "user", content: [getDocumentBlock(bytes, job.mime), { type: "text", text: instruction }] }],
      }),
    })
    if (!response.ok) throw new Error(`La extracción no pudo completarse (${response.status}).`)
    const result = await response.json()
    const extracted = extractJson(result.content?.find((item: { type: string }) => item.type === "text")?.text || "")
    await supabase.from("import_jobs").update({ status: "needs_review", extracted_json: extracted, confidence: extracted.confidence }).eq("id", jobId)
    return new Response(JSON.stringify({ status: "needs_review", job_id: jobId, ...extracted }), { headers: { "content-type": "application/json" } })
  } catch (error) {
    if (jobId) await supabase.from("import_jobs").update({ status: "failed", error: error instanceof Error ? error.message : "Error desconocido" }).eq("id", jobId)
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "No se pudo procesar el archivo." }), { status: 400, headers: { "content-type": "application/json" } })
  }
})
