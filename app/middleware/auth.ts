export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated, loadAuth } = useAuthState()

  // Load auth from localStorage on first navigation
  loadAuth()

  if (!isAuthenticated.value) {
    return navigateTo('/auth/login')
  }
})
