import { z } from "zod"

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Usa una fecha válida.")
const time = z.string().regex(/^\d{2}:\d{2}$/, "Usa una hora en formato HH:mm.")

export const profileSchema = z.object({
  name: z.string().max(120).default(""),
  organization: z.string().max(160).default(""),
  email: z.string().email().or(z.literal("")).default(""),
})

export const shiftBlockSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "El período necesita un nombre.").max(120),
  status: z.enum(["confirmed", "pending"]),
  startDate: isoDate,
  endDate: isoDate,
  weekdayStart: time.or(z.literal("")),
  weekdayEnd: time.or(z.literal("")),
  saturday: z.object({
    mode: z.enum(["free", "worked", "pending"]),
    start: time.or(z.literal("")).optional(),
    end: time.or(z.literal("")).optional(),
  }),
  sunday: z.object({ mode: z.enum(["free", "worked"]) }),
  compensationDates: z.array(isoDate).default([]),
  notes: z.string().max(1000).default(""),
})

export const vacationSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1).max(120),
  startDate: isoDate,
  endDate: isoDate,
  reminders: z.array(z.number().int().nonnegative()).default([]),
  notes: z.string().max(1000).default(""),
})

export const reminderSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(240),
  dueDate: isoDate.or(z.literal("")),
  category: z.string().max(60),
  priority: z.enum(["alta", "media", "baja"]),
  done: z.boolean().default(false),
  dueTime: time.or(z.literal("")).default(""),
  leadMinutes: z.enum(["0", "60", "1440", "10080"]).or(z.number().int().nonnegative()).default(0),
  channels: z.array(z.enum(["app", "email", "push"])).min(1).default(["app"]),
  recurrence: z.enum(["none", "monthly", "quarterly"]).default("none"),
})

export const notificationSettingsSchema = z.object({
  email: z.string().email().or(z.literal("")),
  shiftChanges: z.boolean(),
  weekends: z.boolean(),
  vacations: z.boolean(),
  personal: z.boolean(),
})

export const validateDateRange = (startDate, endDate) => {
  if (startDate > endDate) {
    throw new Error("La fecha de inicio no puede ser posterior a la fecha final.")
  }
}

export const validateShiftBlock = (block) => {
  const parsed = shiftBlockSchema.parse(block)
  validateDateRange(parsed.startDate, parsed.endDate)

  if (parsed.weekdayStart && parsed.weekdayEnd && parsed.weekdayEnd <= parsed.weekdayStart) {
    throw new Error("La salida L-V debe ser posterior a la entrada.")
  }

  if (parsed.saturday.mode === "worked") {
    if (!parsed.saturday.start || !parsed.saturday.end) {
      throw new Error("Completa el horario del sábado trabajado.")
    }
    if (parsed.saturday.end !== "00:00" && parsed.saturday.end <= parsed.saturday.start) {
      throw new Error("La salida del sábado debe ser posterior a la entrada.")
    }
  }

  return parsed
}
