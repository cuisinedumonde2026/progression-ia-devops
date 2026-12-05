import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore, type AuthTokens } from '@/features/auth/store'

export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '' })

const AUTH_PATHS = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/logout']

http.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState()
  if (token && !AUTH_PATHS.includes(config.url ?? '')) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing: Promise<string | null> | null = null

const accountOf = (jwt: string): string | undefined => {
  try {
    return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).username
  } catch {
    return undefined
  }
}

function refreshAccessToken(): Promise<string | null> {
  const { token, refreshToken } = useAuthStore.getState()
  if (!refreshToken) return Promise.resolve(null)
  // Ignore the outcome if the session changed meanwhile (sign-out, or another tab refreshed).
  const unchanged = () => useAuthStore.getState().refreshToken === refreshToken
  // A request is only replayed with a token of the account that sent it.
  const sameAccountToken = () => {
    const current = useAuthStore.getState().token
    return current && token && accountOf(current) === accountOf(token) ? current : null
  }

  refreshing ??= http
    .post<AuthTokens>('/api/auth/refresh', { refresh_token: refreshToken })
    .then(({ data }) => {
      if (!unchanged()) return sameAccountToken()
      useAuthStore.getState().setTokens(data)
      return data.token
    })
    .catch(() => {
      if (!unchanged()) return sameAccountToken()
      useAuthStore.getState().clear()
      return null
    })
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

http.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
  if (error.response?.status !== 401 || !config || config._retried || AUTH_PATHS.includes(config.url ?? '')) {
    throw error
  }

  const token = await refreshAccessToken()
  if (!token) throw error

  config._retried = true
  config.headers.Authorization = `Bearer ${token}`
  return http(config)
})
