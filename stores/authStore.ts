'use client'

import { create } from 'zustand'

export type User = {
  id: string
  name: string
  email: string
  role: 'sponsor' | 'exhibitor'
}

type AuthState = {
  user: User | null

  setUser: (user: User | null) => void

  clearUser: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  setUser: (user) => {
    set({ user })
  },

  clearUser: () => {
    set({ user: null })

    localStorage.removeItem('token')
  },
}))
