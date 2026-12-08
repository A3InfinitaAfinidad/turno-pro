import { defaultAppData } from "../data/appDefaults"
import { migrate } from "./dataMigration"
import { loadAppSnapshot, saveAppSnapshot } from "./repositories/appRepository"
import { getSession } from "./authService"
import { isSupabaseConfigured, supabase } from "./supabaseClient"

const STORAGE_KEY = "turnopro:fase1:v1"

const cloneData = (data) => JSON.parse(JSON.stringify(data))

const getInitialData = async () => {
  if (import.meta.env.DEV) {
    const { defaultAppData: developmentData } = await import("../dev/seedData")
    return cloneData(developmentData)
  }

  return cloneData(defaultAppData)
}

const withoutMeta = (data) => {
  const payload = { ...data }
  delete payload.storageMode
  delete payload.seeded
  delete payload.error
  return payload
}

const loadLocalData = async (extra = {}) => {
  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    const seeded = await getInitialData()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return { ...seeded, storageMode: "local", seeded: import.meta.env.DEV, ...extra }
  }

  try {
    const parsed = JSON.parse(stored)
    return {
      ...migrate(parsed, parsed?.appDataVersion),
      storageMode: "local",
      seeded: false,
      ...extra,
    }
  } catch {
    const backupKey = `${STORAGE_KEY}:corrupt:${Date.now()}`
    window.localStorage.setItem(backupKey, stored)
    const recovered = await getInitialData()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recovered))
    return {
      ...recovered,
      storageMode: "local",
      seeded: import.meta.env.DEV,
      error: `No se pudieron leer los datos locales. Se creó un respaldo en ${backupKey}.`,
      ...extra,
    }
  }
}

const loadRemoteData = async () => {
  const session = await getSession()
  if (!session?.user) {
    throw new Error("AUTH_REQUIRED")
  }

  const data = await loadAppSnapshot(supabase, session.user)
  return { ...data, storageMode: "supabase", seeded: false }
}

export const loadAppData = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return loadLocalData()
  }

  return loadRemoteData()
}

export const saveAppData = async (data) => {
  const payload = withoutMeta(data)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))

  if (!isSupabaseConfigured || !supabase) {
    return { storageMode: "local" }
  }

  const session = await getSession()
  if (!session?.user) {
    throw new Error("AUTH_REQUIRED")
  }

  await saveAppSnapshot(supabase, session.user, payload)
  return { storageMode: "supabase" }
}
