import { useMemo, useState } from "react"
import { Bell, Mail, Send } from "lucide-react"
import { emailProviderLabel, isEmailConfigured, sendEmailNotification } from "../services/emailService"
import { formatFullDate, formatLongDate } from "../utils/date"
import { applyCompensatoryRestRules } from "../utils/compensation"
import { getBlockPeriod, getNextChange, getSaturdaySchedule, getWeekdaySchedule, getWeeklyRestDays } from "../utils/schedule"
import { getFreeSaturdayLabel } from "../utils/freeSaturdays"
import { THEME } from "./ThemeStyles"
import { Button } from "./UI/Button"
import { Input } from "./UI/Input"

const toggleItems = [
  ["shiftChanges", "Próximo turno"],
  ["weekends", "Sábado y domingo"],
  ["vacations", "Vacaciones"],
  ["personal", "Personal"],
]

const noticeTypes = [
  ["nextShift", "Próximo turno"],
  ["dayOff", "Día libre"],
  ["vacation", "Vacaciones"],
  ["personal", "Aviso personal"],
]

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1)

const getStartLabel = (block) => block
  ? capitalize(formatFullDate(block.startDate))
  : "Sin fecha registrada"

const getScheduleMessage = (block) => {
  const lines = [
    `Hola Itzel,`,
    `Tu próximo turno de trabajo en Banco General inicia el ${capitalize(formatLongDate(block.startDate))} y finaliza el ${formatFullDate(block.endDate)}.`,
    ``,
    `Este es tu próximo horario de dos semanas:`,
    ``,
    `${block.name}:`,
    `Lunes a viernes: ${getWeekdaySchedule(block)}`,
    `Sábado: ${getSaturdaySchedule(block)}`,
    `Domingo: ${block.sunday.mode === "worked" ? "Trabajado" : "Libre"}`,
  ]

  if (block.notes?.trim()) {
    lines.push("", `Observación: ${block.notes.trim()}`)
  }

  const restWeeks = getWeeklyRestDays(block)
  if (restWeeks.length) {
    lines.push("", "Descansos de este período:")
    restWeeks.forEach((week) => {
      const dates = week.dates.map((item) => capitalize(formatLongDate(item.date))).join(" + ")
      lines.push(`Semana ${week.number}: ${dates}`)
    })
  }

  lines.push("", "Consulta el calendario en tu aplicación TurnoPro.")
  return lines.join("\n")
}

const getNextRestDate = (block) => {
  const todayKey = new Date().toISOString().slice(0, 10)
  return getWeeklyRestDays(block)
    .flatMap((week) => week.dates.map((item) => item.date))
    .sort()
    .find((date) => date >= todayKey) || ""
}

const getNoticeDraft = (type, block, vacations = []) => {
  if (type === "nextShift" && block) {
    return {
      subject: `TurnoPro: próximo turno inicia el ${getStartLabel(block)}`,
      message: getScheduleMessage(block),
    }
  }

  if (type === "dayOff" && block) {
    const date = getNextRestDate(block)
    return {
      subject: date ? `TurnoPro: día libre el ${getStartLabel({ startDate: date })}` : "TurnoPro: aviso de día libre",
      message: date
        ? `Recuerda: tienes un día libre el ${getStartLabel({ startDate: date })}.\n\nVerifícalo en tu aplicación TurnoPro.`
        : "Escribe aquí el día libre que deseas recordar.\n\nVerifícalo en tu aplicación TurnoPro.",
    }
  }

  if (type === "vacation") {
    const vacation = vacations[0]
    return {
      subject: "TurnoPro: recordatorio de vacaciones",
      message: vacation
        ? `Recuerda tus vacaciones: del ${getStartLabel({ startDate: vacation.startDate })} al ${getStartLabel({ startDate: vacation.endDate })}.\n\nVerifícalo en tu aplicación TurnoPro.`
        : "Escribe aquí las fechas de tus vacaciones.\n\nVerifícalo en tu aplicación TurnoPro.",
    }
  }

  return {
    subject: "TurnoPro: aviso personal",
    message: "Escribe aquí tu aviso personal.\n\nVerifícalo en tu aplicación TurnoPro.",
  }
}

export function NotificationsPanel({ settings, onUpdate, blocks, vacations = [], notificationQueue = [], freeSaturdays = [], onMarkNotificationRead, onSaveFreeSaturday }) {
  const [status, setStatus] = useState("")
  const [sending, setSending] = useState(false)
  const [noticeType, setNoticeType] = useState("nextShift")
  const [subjectOverride, setSubjectOverride] = useState(null)
  const [messageOverride, setMessageOverride] = useState(null)
  const [manualSaturday, setManualSaturday] = useState("")
  const nextChange = useMemo(() => getNextChange(blocks), [blocks])
  const nextBlock = useMemo(
    () => nextChange.block ? applyCompensatoryRestRules(nextChange.block) : null,
    [nextChange.block],
  )

  const draft = useMemo(() => getNoticeDraft(noticeType, nextBlock, vacations), [noticeType, nextBlock, vacations])
  const subject = subjectOverride ?? draft.subject
  const message = messageOverride ?? draft.message
  const unreadNotifications = notificationQueue.filter((notification) => !notification.readAt)
  const sortedFreeSaturdays = [...freeSaturdays].sort((left, right) => left.date.localeCompare(right.date)).slice(-6).reverse()

  const handleSend = async () => {
    setSending(true)
    setStatus("")

    const blockText = nextBlock
      ? `${nextBlock.name} · ${getBlockPeriod(nextBlock)}`
      : "Aviso manual"

    try {
      const result = await sendEmailNotification({
        toEmail: settings.email,
        subject,
        message,
        payload: { block: blockText },
      })

      setStatus(result.simulated ? "Prueba preparada" : result.message)
    } catch (error) {
      setStatus(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <p style={{ fontSize: 14, fontWeight: 600, color: THEME.colors.primary, margin: 0 }}>Correo</p>
        <h1 style={{ fontFamily: THEME.fonts.primary, fontSize: 32, fontWeight: 700, color: THEME.colors.textPrimary, margin: '8px 0' }}>Notificaciones</h1>
      </div>

      <div style={{ borderRadius: 12, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, padding: 20, boxShadow: THEME.shadows.soft }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.primary, margin: 0 }}>CENTRO DE AVISOS</p>
            <h2 style={{ fontFamily: THEME.fonts.primary, fontSize: 22, fontWeight: 700, color: THEME.colors.textPrimary, margin: '6px 0 0' }}>Tus avisos</h2>
          </div>
          <span style={{ borderRadius: 999, backgroundColor: unreadNotifications.length ? `${THEME.colors.warning}18` : `${THEME.colors.primary}12`, color: unreadNotifications.length ? THEME.colors.warning : THEME.colors.primary, padding: '6px 10px', fontSize: 12, fontWeight: 700 }}>{unreadNotifications.length} sin leer</span>
        </div>
        {notificationQueue.length ? <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>{notificationQueue.slice(0, 8).map((notification) => <button key={notification.id} type="button" onClick={() => !notification.readAt && onMarkNotificationRead?.(notification.id)} style={{ display: 'grid', gridTemplateColumns: '8px 1fr', gap: 10, textAlign: 'left', border: `1px solid ${THEME.colors.border}`, borderRadius: 8, padding: 10, backgroundColor: notification.readAt ? THEME.colors.surface : `${THEME.colors.accent}10`, color: THEME.colors.textPrimary }}><span style={{ width: 8, height: 8, marginTop: 5, borderRadius: '50%', backgroundColor: notification.readAt ? THEME.colors.border : THEME.colors.primary }} /><span><strong>{notification.payload?.title || notification.kind}</strong><br /><span style={{ fontSize: 13, color: THEME.colors.textSecondary }}>{notification.payload?.message || "Aviso de TurnoPro"}</span></span></button>)}</div> : <p style={{ margin: '14px 0 0', fontSize: 14, color: THEME.colors.textSecondary }}>No tienes avisos todavía. Los avisos automáticos aparecerán aquí cuando el programador esté activo.</p>}
      </div>

      <div style={{ borderRadius: 12, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, padding: 20, boxShadow: THEME.shadows.soft }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: THEME.colors.primary, margin: 0 }}>SÁBADOS LIBRES</p>
        <h2 style={{ fontFamily: THEME.fonts.primary, fontSize: 22, fontWeight: 700, color: THEME.colors.textPrimary, margin: '6px 0 0' }}>Historial y estimaciones</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}><input type="date" value={manualSaturday} onChange={(event) => setManualSaturday(event.target.value)} aria-label="Fecha del sábado libre otorgado" style={{ height: 40, border: `1px solid ${THEME.colors.border}`, borderRadius: 8, paddingInline: 10 }} /><button type="button" disabled={!manualSaturday} onClick={() => { onSaveFreeSaturday?.({ date: manualSaturday, status: "confirmed", source: "manual", notes: "Registrado por la usuaria." }); setManualSaturday("") }} style={{ height: 40, borderRadius: 8, paddingInline: 12, backgroundColor: THEME.colors.primary, color: "white", fontSize: 13, fontWeight: 700 }}>Registrar sábado libre</button></div>
        {sortedFreeSaturdays.length ? <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>{sortedFreeSaturdays.map((item) => <div key={item.id || item.date} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: `1px solid ${THEME.colors.border}`, paddingBlock: 8, fontSize: 14 }}><span>{item.date}</span><strong style={{ color: item.status === 'confirmed' ? THEME.colors.primary : THEME.colors.warning }}>{getFreeSaturdayLabel(item.status)}</strong></div>)}</div> : <p style={{ margin: '14px 0 0', fontSize: 14, color: THEME.colors.textSecondary }}>Aún no hay sábados libres confirmados o estimados.</p>}
      </div>

      <div style={{ borderRadius: 12, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, padding: 20, boxShadow: THEME.shadows.soft }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 10, backgroundColor: THEME.colors.surfaceLight, color: THEME.colors.primary }}>
            <Mail style={{ width: 20, height: 20 }} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 16, fontWeight: 600, color: THEME.colors.textPrimary, margin: 0 }}>{isEmailConfigured ? emailProviderLabel : "Correo no configurado"}</p>
            <p style={{ fontSize: 14, color: THEME.colors.textSecondary, margin: '6px 0 0 0' }}>{settings.email || "Correo pendiente"}</p>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: THEME.colors.textPrimary }}>
            <span>Correo destino</span>
            <Input value={settings.email} onChange={(e) => onUpdate({ email: e.target.value })} type="email" />
          </label>
        </div>

        <div style={{ marginTop: 16, borderRadius: 8, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surfaceLight, padding: 12 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: THEME.colors.textSecondary, margin: 0 }}>PRÓXIMO AVISO</p>
          <p style={{ fontSize: 15, fontWeight: 600, color: THEME.colors.textPrimary, margin: '6px 0 0 0' }}>
            {nextBlock ? `${nextBlock.name}: inicia el ${getStartLabel(nextBlock)}` : "Puedes redactar un aviso manual"}
          </p>
        </div>

        <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: THEME.colors.textPrimary }}>
            <span>Tipo de aviso</span>
            <select value={noticeType} onChange={(event) => { setNoticeType(event.target.value); setSubjectOverride(null); setMessageOverride(null) }} style={{ height: 44, borderRadius: 8, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, paddingInline: 12, color: THEME.colors.textPrimary }}>
              {noticeTypes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: THEME.colors.textPrimary }}>
            <span>Asunto editable</span>
            <Input value={subject} onChange={(event) => setSubjectOverride(event.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: THEME.colors.textPrimary }}>
            <span>Mensaje y observación</span>
            <textarea value={message} onChange={(event) => setMessageOverride(event.target.value)} rows="8" style={{ borderRadius: 8, border: `1px solid ${THEME.colors.border}`, padding: 12, resize: 'vertical', color: THEME.colors.textPrimary }} />
          </label>
        </div>

        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {toggleItems.map(([key, label]) => (
            <label key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 8, border: `1px solid ${THEME.colors.border}`, backgroundColor: THEME.colors.surface, padding: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: THEME.colors.textPrimary }}>
                <Bell style={{ width: 18, height: 18, color: THEME.colors.primary }} />
                {label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(settings[key])}
                onChange={() => onUpdate({ [key]: !settings[key] })}
                style={{ width: 20, height: 20, accentColor: THEME.colors.primary }}
              />
            </label>
          ))}
        </div>

        <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          <Button onClick={handleSend} disabled={sending || !settings.email || !subject.trim() || !message.trim()} style={{ paddingInline: 20, paddingBlock: 10 }}>
            <Send style={{ width: 16, height: 16 }} />
            {sending ? "Enviando" : "Enviar aviso manual"}
          </Button>

          {status ? <p style={{ fontSize: 14, color: THEME.colors.textSecondary, margin: 0 }}>{status}</p> : null}
        </div>
      </div>
    </section>
  )
}
