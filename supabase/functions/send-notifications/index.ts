import { createClient } from "npm:@supabase/supabase-js@2"

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

Deno.serve(async (request) => {
  if (request.method !== "POST" || request.headers.get("x-turnopro-cron-secret") !== Deno.env.get("TURNOPRO_CRON_SECRET")) return json({ error: "No autorizado" }, 401)
  const apiKey = Deno.env.get("RESEND_API_KEY")
  const from = Deno.env.get("RESEND_FROM_EMAIL")
  const now = new Date().toISOString()
  const { data: pending, error } = await supabase.from("notification_queue").select("id,kind,payload,attempts").eq("channel", "email").eq("status", "pending").lte("scheduled_for", now).order("scheduled_for").limit(50)
  if (error) return json({ error: error.message }, 500)
  if (!apiKey || !from) return json({ ok: false, error: "RESEND_API_KEY y RESEND_FROM_EMAIL no están configuradas." }, 503)

  let sent = 0
  let failed = 0
  for (const item of pending || []) {
    const attempts = Number(item.attempts || 0) + 1
    const recipient = item.payload?.to_email
    try {
      if (!recipient) throw new Error("El aviso no tiene destinatario.")
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [recipient], subject: item.payload?.title || "Aviso de TurnoPro", text: item.payload?.message || "Tienes un nuevo aviso en TurnoPro." }),
      })
      if (!response.ok) throw new Error(`Resend respondió ${response.status}.`)
      await supabase.from("notification_queue").update({ status: "sent", attempts, sent_at: new Date().toISOString(), error: null }).eq("id", item.id)
      sent += 1
    } catch (sendError) {
      const retry = attempts < 3
      await supabase.from("notification_queue").update({ status: retry ? "pending" : "failed", attempts, error: String(sendError.message || "Error de envío"), scheduled_for: retry ? new Date(Date.now() + attempts * 15 * 60 * 1000).toISOString() : now }).eq("id", item.id)
      failed += 1
    }
  }
  return json({ ok: true, sent, failed })
})
