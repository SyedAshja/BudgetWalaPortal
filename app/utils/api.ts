import type { UseFetchOptions } from 'nuxt/app'

export function useApi<T>(path: string, options: UseFetchOptions<T> = {}) {
  const config = useRuntimeConfig()
  const auth = useAuthState()

  return useFetch<T>(path, {
    baseURL: config.public.apiBase as string,
    headers: {
      ...(auth.token.value ? { Authorization: `Bearer ${auth.token.value}` } : {}),
    },
    ...options,
  })
}

export async function $api<T>(path: string, options: RequestInit & { body?: any } = {}): Promise<T> {
  const config = useRuntimeConfig()
  const auth = useAuthState()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(auth.token.value ? { Authorization: `Bearer ${auth.token.value}` } : {}),
  }

  const res = await $fetch<T>(path, {
    baseURL: config.public.apiBase as string,
    headers,
    ...options,
  })

  return res
}
