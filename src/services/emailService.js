import emailjs from "@emailjs/browser"

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

export const isEmailConfigured = Boolean(serviceId && templateId && publicKey)

export const sendEmailNotification = async ({ toEmail, subject, message, payload = {} }) => {
  if (!isEmailConfigured) {
    return {
      sent: false,
      simulated: true,
      message: "EmailJS pendiente de configuración.",
    }
  }

  await emailjs.send(
    serviceId,
    templateId,
    {
      to_email: toEmail,
      subject,
      message,
      ...payload,
    },
    { publicKey },
  )

  return { sent: true, simulated: false, message: "Correo enviado." }
}
