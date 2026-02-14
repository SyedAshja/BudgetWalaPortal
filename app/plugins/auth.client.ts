export default defineNuxtPlugin(() => {
  const { loadAuth } = useAuthState()
  loadAuth()
})
