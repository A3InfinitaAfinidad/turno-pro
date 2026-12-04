import { supabase } from "./supabaseClient"

const requireClient = () => {
  if (!supabase) {
    throw new Error("Supabase no está configurado.")
  }

  return supabase
}

export const getSession = async () => {
  const client = requireClient()
  const { data, error } = await client.auth.getSession()

  if (error) throw error
  return data.session
}

export const subscribeToAuthChanges = (callback) => {
  if (!supabase) return () => {}

  const { data } = supabase.auth.onAuthStateChange((event, session) => callback(session, event))
  return () => data.subscription.unsubscribe()
}

export const signIn = async ({ email, password }) => {
  const client = requireClient()
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.session
}

export const signUp = async ({ email, password, name }) => {
  const client = requireClient()
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  })
  if (error) throw error
  return data
}

export const sendMagicLink = async (email) => {
  const client = requireClient()
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  })
  if (error) throw error
}

export const resetPassword = async (email) => {
  const client = requireClient()
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/configuracion`,
  })
  if (error) throw error
}

export const updatePassword = async (password) => {
  const client = requireClient()
  const { error } = await client.auth.updateUser({ password })
  if (error) throw error
}

export const signOut = async () => {
  const client = requireClient()
  const { error } = await client.auth.signOut()
  if (error) throw error
}
