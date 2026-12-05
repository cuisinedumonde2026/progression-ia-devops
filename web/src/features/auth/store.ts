import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthTokens {
  token: string
  refresh_token: string
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  setTokens: (tokens: AuthTokens) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      refreshToken: null,
      setTokens: ({ token, refresh_token }) => set({ token, refreshToken: refresh_token }),
      clear: () => set({ token: null, refreshToken: null }),
    }),
    { name: 'auth' },
  ),
)
