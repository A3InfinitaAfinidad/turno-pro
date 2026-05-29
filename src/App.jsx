import { useState } from "react"
import { AppHeader } from "./components/AppHeader"
import { AppNavigation } from "./components/AppNavigation"
import { CalendarMonth } from "./components/CalendarMonth"
import { Dashboard } from "./components/Dashboard"
import { NotificationsPanel } from "./components/NotificationsPanel"
import { PersonalReminders } from "./components/PersonalReminders"
import { ShiftBlockForm } from "./components/ShiftBlockForm"
import { VacationsPanel } from "./components/VacationsPanel"
import { useTurnoData } from "./hooks/useTurnoData"

function App() {
  const [activeSection, setActiveSection] = useState("inicio")
  const turnoData = useTurnoData()

  const renderSection = () => {
    if (turnoData.loading) {
      return (
        <div className="rounded-lg border border-[var(--color-line)] bg-white/80 p-6 shadow-[var(--shadow-soft)]">
          <div className="h-4 w-28 rounded-full bg-stone-200" />
          <div className="mt-5 h-9 w-3/4 rounded-full bg-stone-200" />
          <div className="mt-3 h-4 w-full rounded-full bg-stone-100" />
          <div className="mt-2 h-4 w-2/3 rounded-full bg-stone-100" />
        </div>
      )
    }

    if (activeSection === "calendario") {
      return <CalendarMonth blocks={turnoData.shiftBlocks} />
    }

    if (activeSection === "bloques") {
      return (
        <ShiftBlockForm
          blocks={turnoData.shiftBlocks}
          onSave={turnoData.saveShiftBlock}
          onDelete={turnoData.deleteShiftBlock}
        />
      )
    }

    if (activeSection === "vacaciones") {
      return (
        <VacationsPanel
          vacations={turnoData.vacations}
          onSave={turnoData.saveVacation}
          onDelete={turnoData.deleteVacation}
        />
      )
    }

    if (activeSection === "personal") {
      return (
        <PersonalReminders
          reminders={turnoData.personalReminders}
          onSave={turnoData.savePersonalReminder}
          onDelete={turnoData.deletePersonalReminder}
          onToggle={turnoData.togglePersonalReminder}
        />
      )
    }

    if (activeSection === "correo") {
      return (
        <NotificationsPanel
          settings={turnoData.notificationSettings}
          onUpdate={turnoData.updateNotificationSettings}
          blocks={turnoData.shiftBlocks}
        />
      )
    }

    return (
      <Dashboard
        blocks={turnoData.shiftBlocks}
        vacations={turnoData.vacations}
        notificationSettings={turnoData.notificationSettings}
      />
    )
  }

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <AppHeader profile={turnoData.profile} storageMode={turnoData.storageMode} />
      <AppNavigation activeSection={activeSection} onChange={setActiveSection} />

      <main className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6 lg:px-8">
        {turnoData.error ? (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
            {turnoData.error}
          </div>
        ) : null}
        {renderSection()}
      </main>
    </div>
  )
}

export default App
