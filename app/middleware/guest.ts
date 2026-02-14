export default defineNuxtRouteMiddleware(() => {
  const { isAuthenticated, loadAuth } = useAuthState()

  loadAuth()

  if (isAuthenticated.value) {
    return navigateTo('/')
  }
})
