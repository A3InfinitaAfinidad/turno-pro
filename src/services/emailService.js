import emailjs from "@emailjs/browser"
import { isSupabaseConfigured, supabase } from "./supabaseClient"

const emailJsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
}

const isEmailJsConfigured = Object.values(emailJsConfig).every(Boolean)

// EmailJS sirve para envíos manuales sin dominio propio; Supabase queda disponible para el backend automático.
export const isEmailConfigured = isEmailJsConfigured || isSupabaseConfigured
export const emailProviderLabel = isEmailJsConfigured
  ? "Correo manual disponible (EmailJS)"
  : isSupabaseConfigured
    ? "Correo backend disponible"
    : "Correo no configurado"

const getFunctionErrorMessage = async (error) => {
  const response = error?.context
  if (response?.clone) {
    try {
      const body = await response.clone().json()
      if (body?.error) return body.error
    } catch {
      // Conserva el mensaje original si la función no devolvió JSON.
    }
  }
  return error?.message || "No se pudo enviar el correo."
}

export const sendEmailNotification = async ({ toEmail, subject, message, payload = {} }) => {
  if (isEmailJsConfigured) {
    await emailjs.send(
      emailJsConfig.serviceId,
      emailJsConfig.templateId,
      {
        to_email: toEmail,
        subject,
        message,
        name: "TurnoPro",
        time: new Date().toLocaleString("es-PA"),
        ...payload,
      },
      emailJsConfig.publicKey,
    )
    return { sent: true, simulated: false, message: "Solicitud aceptada por EmailJS. Revisa Email History y la carpeta Spam del destinatario." }
  }

  if (!supabase) return { sent: false, simulated: false, message: "Configura Supabase para activar el correo backend." }

  const { data, error } = await supabase.functions.invoke("send-notification-test", {
    body: { toEmail, subject, message, payload },
  })
  if (error) throw new Error(await getFunctionErrorMessage(error))
  return data
}
