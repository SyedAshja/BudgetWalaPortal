interface ApiResponse<T> {
  success: boolean
  data: T
  error?: {
    code: string
    message: string
    details?: any
  }
}

interface SignupResponse {
  message: string
  identifier: string
  expires_in_seconds: number
}

interface AuthResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: {
    id: number
    name: string
    email: string
    roles: string[]
    created_at: string
    updated_at: string
  }
}

export const useAuth = () => {
  const authState = useAuthState()
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase as string

  async function initiateSignup(name: string, identifier: string) {
    return await $fetch<ApiResponse<SignupResponse>>('/auth/signup', {
      baseURL: apiBase,
      method: 'POST',
      body: { name, identifier },
    })
  }

  async function verifySignupOTP(identifier: string, otp: string) {
    const res = await $fetch<ApiResponse<AuthResponse>>('/auth/verify-otp', {
      baseURL: apiBase,
      method: 'POST',
      body: { identifier, otp },
    })

    if (res.success && res.data) {
      authState.setAuth(res.data)
    }

    return res
  }

  async function login(email: string, password: string) {
    const res = await $fetch<ApiResponse<AuthResponse>>('/auth/login', {
      baseURL: apiBase,
      method: 'POST',
      body: { email, password },
    })

    if (res.success && res.data) {
      authState.setAuth(res.data)
    }

    return res
  }

  async function sendLoginOTP(identifier: string) {
    return await $fetch<ApiResponse<{ message: string; expires_in_seconds: number }>>('/auth/otp/send', {
      baseURL: apiBase,
      method: 'POST',
      body: { identifier },
    })
  }

  async function verifyLoginOTP(identifier: string, otp: string) {
    const res = await $fetch<ApiResponse<AuthResponse>>('/auth/otp/verify', {
      baseURL: apiBase,
      method: 'POST',
      body: { identifier, otp },
    })

    if (res.success && res.data) {
      authState.setAuth(res.data)
    }

    return res
  }

  async function logout() {
    try {
      if (authState.token.value && authState.refreshToken.value) {
        await $fetch('/auth/logout', {
          baseURL: apiBase,
          method: 'POST',
          headers: { Authorization: `Bearer ${authState.token.value}` },
          body: { refresh_token: authState.refreshToken.value },
        })
      }
    } catch {
      // Ignore logout errors
    } finally {
      authState.clearAuth()
      navigateTo('/auth/login')
    }
  }

  return {
    initiateSignup,
    verifySignupOTP,
    login,
    sendLoginOTP,
    verifyLoginOTP,
    logout,
  }
}
