import { createClient } from "npm:@supabase/supabase-js@2"

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!)
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

const sendWithEmailJs = async ({ apiKey, serviceId, templateId, recipient, payload }) => {
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: apiKey,
      template_params: {
        to_email: recipient,
        subject: payload?.title || "Aviso de TurnoPro",
        message: payload?.message || "Tienes un nuevo aviso en TurnoPro.",
        name: "TurnoPro",
        time: new Date().toLocaleString("es-PA", { timeZone: "America/Panama" }),
        block: payload?.block || "",
      },
    }),
  })
  if (!response.ok) {
    const details = await response.text()
    throw new Error(`EmailJS respondió ${response.status}: ${details || "error de envío"}`)
  }
}

const sendWithResend = async ({ apiKey, from, recipient, payload }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [recipient], subject: payload?.title || "Aviso de TurnoPro", text: payload?.message || "Tienes un nuevo aviso en TurnoPro." }),
  })
  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Resend respondió ${response.status}: ${details || "error de envío"}`)
  }
}

Deno.serve(async (request) => {
  if (request.method !== "POST" || request.headers.get("x-turnopro-cron-secret") !== Deno.env.get("TURNOPRO_CRON_SECRET")) return json({ error: "No autorizado" }, 401)
  const apiKey = Deno.env.get("RESEND_API_KEY")
  const from = Deno.env.get("RESEND_FROM_EMAIL")
  const emailJsKey = Deno.env.get("EMAILJS_PUBLIC_KEY")
  const emailJsServiceId = Deno.env.get("EMAILJS_SERVICE_ID")
  const emailJsTemplateId = Deno.env.get("EMAILJS_TEMPLATE_ID")
  const now = new Date().toISOString()
  const { data: pending, error } = await supabase.from("notification_queue").select("id,kind,payload,attempts").eq("channel", "email").eq("status", "pending").lte("scheduled_for", now).order("scheduled_for").limit(50)
  if (error) return json({ error: error.message }, 500)
  if ((!apiKey || !from) && (!emailJsKey || !emailJsServiceId || !emailJsTemplateId)) return json({ ok: false, error: "Configura EmailJS o Resend en Supabase Secrets." }, 503)

  let sent = 0
  let failed = 0
  for (const item of pending || []) {
    const attempts = Number(item.attempts || 0) + 1
    const recipient = item.payload?.to_email
    try {
      if (!recipient) throw new Error("El aviso no tiene destinatario.")
      if (emailJsKey && emailJsServiceId && emailJsTemplateId) {
        await sendWithEmailJs({ apiKey: emailJsKey, serviceId: emailJsServiceId, templateId: emailJsTemplateId, recipient, payload: item.payload })
      } else {
        await sendWithResend({ apiKey, from, recipient, payload: item.payload })
      }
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
