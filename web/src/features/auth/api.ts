import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '@/lib/http'
import { useAuthStore, type AuthTokens } from '@/features/auth/store'

export interface User {
  id: number
  email: string
  displayName: string | null
  weeklyGoalHours: number
  createdAt: string
}

interface Credentials {
  email: string
  password: string
  displayName?: string
}

const login = async ({ email, password }: Credentials) => {
  const { data } = await http.post<AuthTokens>('/api/auth/login', { email, password })
  useAuthStore.getState().setTokens(data)
}

export const useMe = () => {
  const token = useAuthStore((s) => s.token)
  return useQuery({ queryKey: ['me'], queryFn: () => http.get<User>('/api/me').then((r) => r.data), enabled: !!token })
}

export const useLogin = () => useMutation({ mutationFn: login })

export const useRegister = () =>
  useMutation({
    mutationFn: async (credentials: Credentials) => {
      await http.post('/api/auth/register', credentials)
      await login(credentials)
    },
  })

export const useUpdateProfile = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { displayName: string | null; weeklyGoalHours: number }) => http.patch<User>('/api/me', body).then((r) => r.data),
    onSuccess: (user) => qc.setQueryData(['me'], user),
  })
}

export const useChangePassword = () =>
  useMutation({ mutationFn: (body: { currentPassword: string; newPassword: string }) => http.post('/api/me/password', body) })

export const useLogout = () => {
  const qc = useQueryClient()
  return () => {
    const { refreshToken, clear } = useAuthStore.getState()
    if (refreshToken) http.post('/api/auth/logout', { refresh_token: refreshToken }).catch(() => undefined)
    clear()
    qc.clear()
  }
}
