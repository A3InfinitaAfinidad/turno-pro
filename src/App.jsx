import { useCallback, useState } from "react"
import { AppHeader } from "./components/AppHeader"
import { AppNavigation } from "./components/AppNavigation"
import { AuthGate } from "./components/AuthGate"
import { CalendarMonth } from "./components/CalendarMonth"
import { Dashboard } from "./components/Dashboard"
import { NotificationsPanel } from "./components/NotificationsPanel"
import { PersonalReminders } from "./components/PersonalReminders"
import { SettingsPanel } from "./components/SettingsPanel"
import { ScheduleImportPanel } from "./components/ScheduleImportPanel"
import { ShiftBlockForm } from "./components/ShiftBlockForm"
import { VacationsPanel } from "./components/VacationsPanel"
import { ToastViewport } from "./components/ToastViewport"
import { useTurnoData } from "./hooks/useTurnoData"
import { THEME } from "./components/ThemeStyles"
import { signOut } from "./services/authService"

function TurnoWorkspace() {
  const [activeSection, setActiveSection] = useState("inicio")
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [toasts, setToasts] = useState([])
  const [pendingDelete, setPendingDelete] = useState(null)
  const turnoData = useTurnoData()

  const dismissToast = useCallback((id) => setToasts((current) => current.filter((toast) => toast.id !== id)), [])
  const notify = useCallback((message, kind = "status") => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, kind }])
    window.setTimeout(() => dismissToast(id), 5000)
  }, [dismissToast])
  const deleteWithUndo = useCallback((item, remove, restore, label) => {
    remove(item.id)
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message: `${label} eliminado.`, actionLabel: "Deshacer", action: () => restore(item) }])
    window.setTimeout(() => dismissToast(id), 8000)
  }, [dismissToast])

  const deleteVacationWithUndo = (id) => {
    const vacation = turnoData.vacations.find((item) => item.id === id)
    if (vacation) deleteWithUndo(vacation, turnoData.deleteVacation, turnoData.saveVacation, "Vacación")
  }

  const deleteReminderWithUndo = (id) => {
    const reminder = turnoData.personalReminders.find((item) => item.id === id)
    if (reminder) deleteWithUndo(reminder, turnoData.deletePersonalReminder, turnoData.savePersonalReminder, "Recordatorio")
  }

  const requestDeleteShift = (id) => {
    const block = turnoData.shiftBlocks.find((item) => item.id === id)
    if (block) setPendingDelete(block)
  }

  const confirmDeleteShift = () => {
    if (!pendingDelete) return
    deleteWithUndo(pendingDelete, turnoData.deleteShiftBlock, turnoData.saveShiftBlock, "Período")
    setPendingDelete(null)
  }

  const renderSection = () => {
    if (turnoData.loading) {
      return (
        <div style={{ borderRadius: 12, border: `1px solid #FDE68A`, backgroundColor: '#FFFBEB', padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ height: 16, width: 160, borderRadius: 9999, backgroundColor: '#E5E7EB' }} />
          <div style={{ marginTop: 20, height: 36, width: '75%', borderRadius: 9999, backgroundColor: '#E5E7EB' }} />
          <div style={{ marginTop: 12, height: 16, width: '100%', borderRadius: 9999, backgroundColor: '#F3F4F6' }} />
          <div style={{ marginTop: 8, height: 16, width: '66%', borderRadius: 9999, backgroundColor: '#F3F4F6' }} />
        </div>
      )
    }

    if (activeSection === "calendario") {
      return (
        <CalendarMonth
          blocks={turnoData.shiftBlocks}
          vacations={turnoData.vacations}
          freeSaturdayPlan={turnoData.freeSaturdayPlan}
        />
      )
    }

    if (activeSection === "bloques") {
      return (
        <ShiftBlockForm
          blocks={turnoData.shiftBlocks}
          onSave={turnoData.saveShiftBlock}
          onDelete={requestDeleteShift}
          onMessage={notify}
          onImportSchedule={() => setIsImportOpen(true)}
        />
      )
    }

    if (activeSection === "vacaciones") {
      return (
        <VacationsPanel
          vacations={turnoData.vacations}
          onSave={turnoData.saveVacation}
          onDelete={deleteVacationWithUndo}
          onMessage={notify}
        />
      )
    }

    if (activeSection === "personal") {
      return (
        <PersonalReminders
          reminders={turnoData.personalReminders}
          onSave={turnoData.savePersonalReminder}
          onDelete={deleteReminderWithUndo}
          onToggle={turnoData.togglePersonalReminder}
          onMessage={notify}
        />
      )
    }

    if (activeSection === "correo") {
      return (
        <NotificationsPanel
          settings={turnoData.notificationSettings}
          onUpdate={turnoData.updateNotificationSettings}
          blocks={turnoData.shiftBlocks}
          vacations={turnoData.vacations}
          notificationQueue={turnoData.notificationQueue}
          freeSaturdays={turnoData.freeSaturdays}
          onMarkNotificationRead={turnoData.markNotificationRead}
          onSaveFreeSaturday={turnoData.saveFreeSaturday}
        />
      )
    }

    if (activeSection === "configuracion") {
      return (
        <SettingsPanel
          data={turnoData}
          storageMode={turnoData.storageMode}
          onImport={turnoData.importData}
          onUpdateFreeSaturdayPlan={turnoData.updateFreeSaturdayPlan}
        />
      )
    }

    return (
      <Dashboard
        blocks={turnoData.shiftBlocks}
        vacations={turnoData.vacations}
        freeSaturdayPlan={turnoData.freeSaturdayPlan}
        notificationSettings={turnoData.notificationSettings}
        onNavigate={setActiveSection}
        onImportSchedule={() => setIsImportOpen(true)}
      />
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 48, backgroundColor: THEME.colors.surfaceLight }}>
      <AppHeader profile={turnoData.profile} storageMode={turnoData.storageMode} saveState={turnoData.saveState} onRetrySave={turnoData.retrySave} onSignOut={signOut} />
      <AppNavigation activeSection={activeSection} onChange={setActiveSection} />

      <main style={{ marginInline: 'auto', width: '100%', maxWidth: 1024, paddingInline: 16, paddingTop: 16, paddingBottom: 24 }}>
        {turnoData.error ? (
          <div style={{ marginBottom: 16, borderRadius: 12, border: '1px solid #FDE68A', backgroundColor: '#FFFBEB', padding: 12, fontSize: 14, fontWeight: 600, color: '#92400E' }}>
            {turnoData.error}
          </div>
        ) : null}
        {renderSection()}
      </main>
      <ScheduleImportPanel
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        existingBlocks={turnoData.shiftBlocks}
        onConfirm={turnoData.importShiftBlocks}
      />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      {pendingDelete ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="delete-period-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 id="delete-period-title" className="font-poppins text-xl font-semibold text-[var(--color-ink)]">¿Eliminar este período?</h2>
            <p className="mt-2 text-sm text-[var(--color-muted)]">Se quitará <strong>{pendingDelete.name}</strong> de tu agenda. Podrás deshacerlo durante 8 segundos después de confirmar.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setPendingDelete(null)} className="h-10 rounded-lg border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-ink)]">Cancelar</button>
              <button type="button" onClick={confirmDeleteShift} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white">Eliminar período</button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}

function App() {
  return (
    <AuthGate>
      <TurnoWorkspace />
    </AuthGate>
  )
}

export default App
