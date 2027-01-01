import { create } from "zustand"
import type { Session, User } from "@supabase/supabase-js"
import { supabase } from "@/core/http/supabase-client"

interface AuthState {
  user: User | null
  session: Session | null
  role: "user" | "admin" | null
  isLoading: boolean
  isAuthModalOpen: boolean
  authMode: "signin" | "signup"

  setAuthModalOpen: (open: boolean, mode?: "signin" | "signup") => void
  setAuthMode: (mode: "signin" | "signup") => void
  initAuth: () => Promise<void>
  signInWithEmail: (
    email: string,
    pass: string
  ) => Promise<{ error: Error | null }>
  signUpWithEmail: (
    email: string,
    pass: string
  ) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
}

async function fetchUserRole(userId: string): Promise<"user" | "admin"> {
  if (!supabase) return "user"
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle()
    if (error || !data) return "user"
    return (data.role as "user" | "admin") || "user"
  } catch {
    return "user"
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  role: null,
  isLoading: true,
  isAuthModalOpen: false,
  authMode: "signin",

  setAuthModalOpen: (open, mode) =>
    set((state) => ({
      isAuthModalOpen: open,
      authMode: mode ?? state.authMode,
    })),

  setAuthMode: (mode) => set({ authMode: mode }),

  initAuth: async () => {
    if (!supabase) {
      set({ isLoading: false })
      return
    }
    try {
      const { data, error } = await supabase.auth.getUser()
      if (error || !data.user) {
        set({ user: null, session: null, role: null, isLoading: false })
        return
      }
      const [role, { data: sessionData }] = await Promise.all([
        fetchUserRole(data.user.id),
        supabase.auth.getSession(),
      ])
      set({
        user: data.user,
        session: sessionData.session,
        role,
        isLoading: false,
      })
    } catch {
      set({ user: null, session: null, role: null, isLoading: false })
    }
  },

  signInWithEmail: async (email, password) => {
    if (!supabase) return { error: new Error("Supabase is not configured") }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) return { error }
    const role = data.user ? await fetchUserRole(data.user.id) : "user"
    set({
      user: data.user,
      session: data.session,
      role,
      isAuthModalOpen: false,
    })
    return { error: null }
  },

  signUpWithEmail: async (email, password) => {
    if (!supabase) return { error: new Error("Supabase is not configured") }
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error }
    set({
      user: data.user,
      session: data.session,
      role: "user",
      isAuthModalOpen: false,
    })
    return { error: null }
  },

  signOut: async () => {
    if (supabase) await supabase.auth.signOut()
    set({ user: null, session: null, role: null })
  },
}))
