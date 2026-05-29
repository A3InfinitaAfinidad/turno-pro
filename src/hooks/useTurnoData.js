import { useCallback, useEffect, useState } from "react"
import { defaultAppData } from "../data/seedData"
import { loadAppData, saveAppData } from "../services/dataStore"
import { sortBlocks } from "../utils/schedule"

const createId = (prefix) => {
  if (window.crypto?.randomUUID) {
    return `${prefix}-${window.crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now()}`
}

export function useTurnoData() {
  const [data, setData] = useState(defaultAppData)
  const [meta, setMeta] = useState({
    loading: true,
    storageMode: "local",
    seeded: false,
    error: "",
  })

  useEffect(() => {
    let isMounted = true

    loadAppData().then((loadedData) => {
      if (!isMounted) {
        return
      }

      const { storageMode, seeded, error = "", ...payload } = loadedData
      setData(payload)
      setMeta({ loading: false, storageMode, seeded, error })
    })

    return () => {
      isMounted = false
    }
  }, [])

  const persist = useCallback(async (nextData) => {
    try {
      const result = await saveAppData(nextData)
      setMeta((current) => ({ ...current, storageMode: result.storageMode, error: "" }))
    } catch (error) {
      setMeta((current) => ({ ...current, error: error.message }))
    }
  }, [])

  const updateData = useCallback(
    (updater) => {
      setData((current) => {
        const nextData = typeof updater === "function" ? updater(current) : updater
        persist(nextData)
        return nextData
      })
    },
    [persist],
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

        return { ...current, shiftBlocks: sortBlocks(shiftBlocks) }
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

  return {
    ...data,
    ...meta,
    saveShiftBlock,
    deleteShiftBlock,
    saveVacation,
    deleteVacation,
    savePersonalReminder,
    deletePersonalReminder,
    togglePersonalReminder,
    updateNotificationSettings,
  }
}
