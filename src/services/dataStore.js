import { signInAnonymously } from "firebase/auth"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { auth, db, isFirebaseConfigured } from "../config/firebase"
import { defaultAppData } from "../data/seedData"

const STORAGE_KEY = "turnopro:fase1:v1"
const FIRESTORE_DOC = ["turnopro", "itzel-miranda"]

const cloneDefaultData = () => JSON.parse(JSON.stringify(defaultAppData))

const mergeWithDefaults = (storedData = {}) => {
  const defaults = cloneDefaultData()

  return {
    ...defaults,
    ...storedData,
    shiftBlocks: storedData.shiftBlocks?.length
      ? storedData.shiftBlocks
      : defaults.shiftBlocks,
    vacations: storedData.vacations?.length ? storedData.vacations : defaults.vacations,
    personalReminders: storedData.personalReminders?.length
      ? storedData.personalReminders
      : defaults.personalReminders,
    notificationSettings: {
      ...defaults.notificationSettings,
      ...storedData.notificationSettings,
    },
    profile: {
      ...defaults.profile,
      ...storedData.profile,
    },
  }
}

const withoutMeta = (data) => {
  const payload = { ...data }
  delete payload.storageMode
  delete payload.seeded
  delete payload.error
  return payload
}

const loadLocalData = (extra = {}) => {
  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (!stored) {
    const seeded = cloneDefaultData()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return { ...seeded, storageMode: "local", seeded: true, ...extra }
  }

  return {
    ...mergeWithDefaults(JSON.parse(stored)),
    storageMode: "local",
    seeded: false,
    ...extra,
  }
}

const ensureAuth = async () => {
  if (!auth?.currentUser) {
    await signInAnonymously(auth)
  }
}

export const loadAppData = async () => {
  if (!isFirebaseConfigured || !db) {
    return loadLocalData()
  }

  try {
    await ensureAuth()
    const ref = doc(db, ...FIRESTORE_DOC)
    const snapshot = await getDoc(ref)

    if (snapshot.exists()) {
      return {
        ...mergeWithDefaults(snapshot.data()),
        storageMode: "firebase",
        seeded: false,
      }
    }

    const seeded = cloneDefaultData()
    await setDoc(ref, {
      ...seeded,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return { ...seeded, storageMode: "firebase", seeded: true }
  } catch (error) {
    return loadLocalData({ error: error.message })
  }
}

export const saveAppData = async (data) => {
  const payload = withoutMeta(data)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))

  if (!isFirebaseConfigured || !db) {
    return { storageMode: "local" }
  }

  await ensureAuth()
  await setDoc(
    doc(db, ...FIRESTORE_DOC),
    {
      ...payload,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  )

  return { storageMode: "firebase" }
}
