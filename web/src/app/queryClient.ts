import { QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/store'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

// Private data must not survive a sign-out or an expired session.
useAuthStore.subscribe((state, previous) => {
  if (previous.token && !state.token) queryClient.clear()
})
