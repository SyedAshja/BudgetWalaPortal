<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
})

const { user } = useAuthState()
const { logout } = useAuth()
</script>

<template>
  <div class="w-full min-h-screen p-10">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p class="mt-1 text-gray-500 dark:text-gray-400">
          Welcome back, <span class="font-medium text-gray-700 dark:text-gray-300">{{ user?.name }}</span>
        </p>
      </div>
      <UButton variant="outline" icon="i-lucide-log-out" @click="logout">
        Logout
      </UButton>
    </div>

    <UCard>
      <template #header>
        <h3 class="text-lg font-semibold">Your Profile</h3>
      </template>
      <div class="space-y-2 text-sm">
        <p><span class="font-medium text-gray-500">Email:</span> {{ user?.email }}</p>
        <p><span class="font-medium text-gray-500">Roles:</span> {{ user?.roles?.join(', ') }}</p>
        <p><span class="font-medium text-gray-500">Member since:</span> {{ user?.created_at }}</p>
      </div>
    </UCard>
  </div>
</template>
