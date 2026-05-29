export const profile = {
  name: "Itzel Miranda",
  organization: "Banco General",
  email: "itzel.miranda@email.com",
}

export const seedShiftBlocks = [
  {
    id: "bloque-1",
    name: "Bloque 1",
    startDate: "2026-10-05",
    endDate: "2026-10-18",
    weekdayStart: "10:00",
    weekdayEnd: "18:15",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "Turno de apertura media con sábado trabajado.",
  },
  {
    id: "bloque-2",
    name: "Bloque 2",
    startDate: "2026-10-19",
    endDate: "2026-11-01",
    weekdayStart: "08:00",
    weekdayEnd: "16:45",
    saturday: { mode: "free", start: "", end: "" },
    sunday: { mode: "worked" },
    compensationDates: [],
    notes: "Bloque con domingo trabajado. Día compensatorio pendiente por confirmar.",
  },
  {
    id: "bloque-3",
    name: "Bloque 3",
    startDate: "2026-11-02",
    endDate: "2026-11-15",
    weekdayStart: "12:45",
    weekdayEnd: "21:00",
    saturday: { mode: "worked", start: "15:00", end: "21:00" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "Turno de cierre.",
  },
  {
    id: "bloque-4",
    name: "Bloque 4",
    startDate: "2026-11-16",
    endDate: "2026-11-29",
    weekdayStart: "08:30",
    weekdayEnd: "17:15",
    saturday: { mode: "worked", start: "07:00", end: "13:30" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "Turno de mañana extendida.",
  },
  {
    id: "bloque-5",
    name: "Bloque 5",
    startDate: "2026-11-30",
    endDate: "2026-12-13",
    weekdayStart: "07:30",
    weekdayEnd: "16:15",
    saturday: { mode: "worked", start: "12:30", end: "19:00" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "Entrada temprana entre semana.",
  },
  {
    id: "bloque-6",
    name: "Bloque 6",
    startDate: "2026-12-14",
    endDate: "2026-12-27",
    weekdayStart: "12:00",
    weekdayEnd: "20:15",
    saturday: { mode: "worked", start: "09:00", end: "15:30" },
    sunday: { mode: "free" },
    compensationDates: [],
    notes: "Cierre suave de fin de año.",
  },
]

export const seedVacations = [
  {
    id: "vacaciones-agosto-2026",
    label: "Vacaciones de agosto",
    startDate: "2026-08-01",
    endDate: "2026-08-31",
    reminders: [30, 7, 1],
    notes: "Vacaciones confirmadas del 1 al 31 de agosto.",
  },
]

export const seedPersonalReminders = [
  {
    id: "personal-1",
    title: "Verificar el bloque de octubre",
    dueDate: "2026-10-02",
    category: "Turnos",
    priority: "media",
    done: false,
  },
  {
    id: "personal-2",
    title: "Preparar correo de recordatorios",
    dueDate: "2026-09-28",
    category: "Personal",
    priority: "baja",
    done: false,
  },
]

export const notificationSettings = {
  email: profile.email,
  shiftChanges: true,
  weekends: true,
  vacations: true,
  personal: true,
}

export const defaultAppData = {
  profile,
  shiftBlocks: seedShiftBlocks,
  vacations: seedVacations,
  personalReminders: seedPersonalReminders,
  notificationSettings,
}
