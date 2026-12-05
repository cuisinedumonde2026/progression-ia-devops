export const errorMessage = (error: unknown) => {
  const data = (error as { response?: { data?: { message?: string; detail?: string } } })?.response?.data
  return data?.message ?? data?.detail ?? 'Une erreur est survenue.'
}
