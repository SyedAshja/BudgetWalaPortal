interface User {
  id: number
  name: string
  email: string
  roles: string[]
  created_at: string
  updated_at: string
}

export const useAuthState = () => {
  const token = useState<string | null>('auth_token', () => null)
  const refreshToken = useState<string | null>('auth_refresh_token', () => null)
  const user = useState<User | null>('auth_user', () => null)

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  function setAuth(data: { access_token: string; refresh_token: string; user: User }) {
    token.value = data.access_token
    refreshToken.value = data.refresh_token
    user.value = data.user

    // Persist in localStorage (client-side only)
    if (import.meta.client) {
      localStorage.setItem('auth_token', data.access_token)
      localStorage.setItem('auth_refresh_token', data.refresh_token)
      localStorage.setItem('auth_user', JSON.stringify(data.user))
    }
  }

  function clearAuth() {
    token.value = null
    refreshToken.value = null
    user.value = null

    if (import.meta.client) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_refresh_token')
      localStorage.removeItem('auth_user')
    }
  }

  function loadAuth() {
    if (import.meta.client) {
      const savedToken = localStorage.getItem('auth_token')
      const savedRefreshToken = localStorage.getItem('auth_refresh_token')
      const savedUser = localStorage.getItem('auth_user')

      if (savedToken && savedUser) {
        token.value = savedToken
        refreshToken.value = savedRefreshToken
        try {
          user.value = JSON.parse(savedUser)
        } catch {
          clearAuth()
        }
      }
    }
  }

  return {
    token,
    refreshToken,
    user,
    isAuthenticated,
    setAuth,
    clearAuth,
    loadAuth,
  }
}
