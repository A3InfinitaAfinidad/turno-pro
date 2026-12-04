import { isSupabaseConfigured, supabase } from "./supabaseClient"

// La clave del proveedor vive en Secrets de la Edge Function, nunca en VITE_ ni en el navegador.
export const isEmailConfigured = isSupabaseConfigured

export const sendEmailNotification = async ({ toEmail, subject, message, payload = {} }) => {
  if (!supabase) return { sent: false, simulated: false, message: "Configura Supabase para activar el correo backend." }

  const { data, error } = await supabase.functions.invoke("send-notification-test", {
    body: { toEmail, subject, message, payload },
  })
  if (error) throw error
  return data
}
