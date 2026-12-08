import { createClient } from "npm:@supabase/supabase-js@2"

const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "content-type": "application/json" }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers })

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers })
  const authHeader = request.headers.get("Authorization")
  if (!authHeader) return json({ error: "Sesión requerida." }, 401)

  const url = Deno.env.get("SUPABASE_URL")!
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!
  const userClient = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } })
  const { data: authData, error: authError } = await userClient.auth.getUser()
  if (authError || !authData.user) return json({ error: "Sesión inválida." }, 401)

  const { toEmail, subject, message, payload = {} } = await request.json()
  if (!toEmail || !subject || !message) return json({ error: "Completa destinatario, asunto y mensaje." }, 400)

  const { data: settings } = await userClient.from("notification_settings").select("email").eq("user_id", authData.user.id).maybeSingle()
  if (settings?.email && settings.email.toLowerCase() !== String(toEmail).toLowerCase()) return json({ error: "Por seguridad, el aviso solo puede enviarse al correo configurado." }, 403)

  const windowStart = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count } = await userClient.from("notification_queue").select("id", { count: "exact", head: true }).eq("user_id", authData.user.id).eq("kind", "manual_test").gte("created_at", windowStart)
  if ((count || 0) >= 5) return json({ error: "Límite de 5 pruebas por hora alcanzado." }, 429)

  const apiKey = Deno.env.get("RESEND_API_KEY")
  const from = Deno.env.get("RESEND_FROM_EMAIL")
  if (!apiKey || !from) return json({ error: "El correo backend aún no está configurado en Supabase Secrets." }, 503)

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [toEmail], subject, text: message }),
  })
  if (!response.ok) {
    const providerBody = await response.text()
    let providerMessage = "Revisa la clave, el remitente y el dominio en Resend."
    try {
      const parsed = JSON.parse(providerBody)
      providerMessage = parsed.message || parsed.name || providerMessage
    } catch {
      // Mantiene un mensaje útil si Resend no devuelve JSON.
    }
    return json({ error: `Resend (${response.status}): ${providerMessage}` }, 502)
  }

  await userClient.from("notification_queue").insert({ user_id: authData.user.id, kind: "manual_test", payload: { ...payload, to_email: toEmail, title: subject, message }, scheduled_for: new Date().toISOString(), status: "sent", channel: "email", sent_at: new Date().toISOString() })
  return json({ sent: true, simulated: false, message: "Correo enviado." })
})
