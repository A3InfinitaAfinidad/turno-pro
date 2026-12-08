import { useCallback, useEffect, useRef, useState } from "react"
import { defaultAppData } from "../data/appDefaults"
import { migrate } from "../services/dataMigration"
import { loadAppData, saveAppData } from "../services/dataStore"
import { sortBlocks } from "../utils/schedule"
import { ensureProjectedFreeSaturday, mergeFreeSaturdays } from "../utils/freeSaturdays"

const createId = (prefix) => {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  return `${prefix}-${Date.now()}`
}

export function useTurnoData() {
  const [data, setData] = useState(defaultAppData)
  const dataRef = useRef(defaultAppData)
  const writeQueueRef = useRef(Promise.resolve())
  const pendingDataRef = useRef(null)
  const persistTimerRef = useRef(null)
  const [meta, setMeta] = useState({
    loading: true,
    storageMode: "local",
    seeded: false,
    error: "",
    saveState: "idle",
  })
  const saveStateRef = useRef("idle")

  useEffect(() => {
    let isMounted = true

    loadAppData()
      .then((loadedData) => {
        if (!isMounted) {
          return
        }

        const { storageMode, seeded, error = "", ...payload } = loadedData
        payload.freeSaturdays = ensureProjectedFreeSaturday(mergeFreeSaturdays(payload.freeSaturdays || [], payload.shiftBlocks || []), payload.freeSaturdayPlan?.monthsInterval || 3)
        dataRef.current = payload
        setData(payload)
        setMeta({ loading: false, storageMode, seeded, error, saveState: "idle" })
      })
      .catch((error) => {
        if (isMounted) {
          setMeta({ loading: false, storageMode: "supabase", seeded: false, error: error.message, saveState: "error" })
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const persist = useCallback((nextData) => {
    pendingDataRef.current = nextData
    saveStateRef.current = "pending"
    setMeta((current) => ({ ...current, saveState: "pending", error: "" }))
    window.clearTimeout(persistTimerRef.current)
    persistTimerRef.current = window.setTimeout(() => {
      const queuedData = pendingDataRef.current
      pendingDataRef.current = null
      saveStateRef.current = "saving"
      setMeta((current) => ({ ...current, saveState: "saving", error: "" }))
      writeQueueRef.current = writeQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          let lastError

          for (let attempt = 0; attempt < 3; attempt += 1) {
            try {
              const result = await saveAppData(queuedData)
              const hasNewerChanges = Boolean(pendingDataRef.current)
              saveStateRef.current = hasNewerChanges ? "pending" : "saved"
              setMeta((current) => ({ ...current, storageMode: result.storageMode, error: "", saveState: hasNewerChanges ? "pending" : "saved" }))
              return
            } catch (error) {
              lastError = error
              await new Promise((resolve) => window.setTimeout(resolve, 250 * (attempt + 1)))
            }
          }

          throw lastError
        })
        .catch((error) => {
          pendingDataRef.current = pendingDataRef.current || queuedData
          saveStateRef.current = "error"
          setMeta((current) => ({ ...current, error: error.message, saveState: "error" }))
        })
    }, 250)
  }, [])

  const retrySave = useCallback(() => {
    persist(pendingDataRef.current || dataRef.current)
  }, [persist])

  useEffect(
    () => {
      const handleBeforeUnload = (event) => {
        if (!["pending", "saving", "error"].includes(saveStateRef.current)) return
        event.preventDefault()
        event.returnValue = ""
      }

      window.addEventListener("beforeunload", handleBeforeUnload)
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload)
        window.clearTimeout(persistTimerRef.current)
      }
    },
    [],
  )

  useEffect(
    () => () => {
      window.clearTimeout(persistTimerRef.current)
    },
    [],
  )

  const updateData = useCallback(
    (updater) => {
      const current = dataRef.current
      const nextData = typeof updater === "function" ? updater(current) : updater
      dataRef.current = nextData
      setData(nextData)
      persist(nextData)
    },
    [persist],
  )

  const importData = useCallback(
    (incomingData) => {
      const source = incomingData?.data || incomingData
      const imported = migrate(source, source?.appDataVersion)
      updateData({
        ...imported,
        shiftBlocks: imported.shiftBlocks.map((block) => ({ ...block, id: createId("bloque") })),
        vacations: imported.vacations.map((vacation) => ({ ...vacation, id: createId("vacacion") })),
        personalReminders: imported.personalReminders.map((reminder) => ({ ...reminder, id: createId("personal") })),
      })
    },
    [updateData],
  )

  const importShiftBlocks = useCallback(
    (blocks) => {
      updateData((current) => ({
        ...current,
        shiftBlocks: sortBlocks((() => {
          const importedRanges = new Set(blocks.map((block) => `${block.startDate}|${block.endDate}`))
          const importedBlocks = blocks.map((block) => {
            const existing = current.shiftBlocks.find((item) => `${item.startDate}|${item.endDate}` === `${block.startDate}|${block.endDate}`)
            return { ...block, id: block.id || existing?.id || createId("bloque") }
          })
          return [
            ...current.shiftBlocks.filter((block) => !importedRanges.has(`${block.startDate}|${block.endDate}`)),
            ...importedBlocks,
          ]
        })()),
      }))
    },
    [updateData],
  )

  const saveShiftBlock = useCallback(
    (block) => {
      updateData((current) => {
        const id = block.id || createId("bloque")
        const nextBlock = { ...block, id }
        const exists = current.shiftBlocks.some((item) => item.id === id)
        const shiftBlocks = exists
          ? current.shiftBlocks.map((item) => (item.id === id ? nextBlock : item))
          : [...current.shiftBlocks, nextBlock]

        const sortedShiftBlocks = sortBlocks(shiftBlocks)
        const freeSaturdays = ensureProjectedFreeSaturday(mergeFreeSaturdays(current.freeSaturdays || [], sortedShiftBlocks), current.freeSaturdayPlan?.monthsInterval || 3)
        return { ...current, shiftBlocks: sortedShiftBlocks, freeSaturdays }
      })
    },
    [updateData],
  )

  const deleteShiftBlock = useCallback(
    (blockId) => {
      updateData((current) => ({
        ...current,
        shiftBlocks: current.shiftBlocks.filter((block) => block.id !== blockId),
      }))
    },
    [updateData],
  )

  const saveVacation = useCallback(
    (vacation) => {
      updateData((current) => {
        const id = vacation.id || createId("vacacion")
        const nextVacation = { ...vacation, id }
        const exists = current.vacations.some((item) => item.id === id)
        const vacations = exists
          ? current.vacations.map((item) => (item.id === id ? nextVacation : item))
          : [...current.vacations, nextVacation]

        return { ...current, vacations }
      })
    },
    [updateData],
  )

  const deleteVacation = useCallback(
    (vacationId) => {
      updateData((current) => ({
        ...current,
        vacations: current.vacations.filter((vacation) => vacation.id !== vacationId),
      }))
    },
    [updateData],
  )

  const savePersonalReminder = useCallback(
    (reminder) => {
      updateData((current) => {
        const id = reminder.id || createId("personal")
        const nextReminder = { ...reminder, id }
        const exists = current.personalReminders.some((item) => item.id === id)
        const personalReminders = exists
          ? current.personalReminders.map((item) => (item.id === id ? nextReminder : item))
          : [...current.personalReminders, nextReminder]

        return { ...current, personalReminders }
      })
    },
    [updateData],
  )

  const deletePersonalReminder = useCallback(
    (reminderId) => {
      updateData((current) => ({
        ...current,
        personalReminders: current.personalReminders.filter(
          (reminder) => reminder.id !== reminderId,
        ),
      }))
    },
    [updateData],
  )

  const togglePersonalReminder = useCallback(
    (reminderId) => {
      updateData((current) => ({
        ...current,
        personalReminders: current.personalReminders.map((reminder) =>
          reminder.id === reminderId ? { ...reminder, done: !reminder.done } : reminder,
        ),
      }))
    },
    [updateData],
  )

  const updateNotificationSettings = useCallback(
    (settings) => {
      updateData((current) => ({
        ...current,
        notificationSettings: { ...current.notificationSettings, ...settings },
      }))
    },
    [updateData],
  )

  const markNotificationRead = useCallback(
    (notificationId) => {
      updateData((current) => ({
        ...current,
        notificationQueue: (current.notificationQueue || []).map((notification) => notification.id === notificationId
          ? { ...notification, readAt: new Date().toISOString() }
          : notification),
      }))
    },
    [updateData],
  )

  const saveFreeSaturday = useCallback(
    (item) => {
      updateData((current) => {
        const next = [...(current.freeSaturdays || []).filter((entry) => entry.date !== item.date), { ...item, id: item.id || createId("sabado") }]
        return { ...current, freeSaturdays: ensureProjectedFreeSaturday(next, current.freeSaturdayPlan?.monthsInterval || 3) }
      })
    },
    [updateData],
  )

  const updateFreeSaturdayPlan = useCallback(
    (plan) => {
      updateData((current) => ({
        ...current,
        freeSaturdayPlan: { id: current.freeSaturdayPlan?.id || "sabado-libre-personal", anchorDate: current.freeSaturdayPlan?.anchorDate || "", monthsInterval: 3, estimatedUntil: current.freeSaturdayPlan?.estimatedUntil || "", notes: current.freeSaturdayPlan?.notes || "", ...plan },
      }))
    },
    [updateData],
  )

  return {
    ...data,
    ...meta,
    retrySave,
    saveShiftBlock,
    deleteShiftBlock,
    saveVacation,
    deleteVacation,
    savePersonalReminder,
    deletePersonalReminder,
    togglePersonalReminder,
    updateNotificationSettings,
    markNotificationRead,
    saveFreeSaturday,
    updateFreeSaturdayPlan,
    importData,
    importShiftBlocks,
  }
}
