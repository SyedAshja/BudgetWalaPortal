<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const auth = useAuth()

const mode = ref<'password' | 'otp'>('password')
const step = ref<'form' | 'otp'>('form')
const loading = ref(false)
const error = ref('')
const success = ref('')

// Form fields
const email = ref('')
const password = ref('')
const otp = ref('')
const timer = ref(0)
let timerInterval: ReturnType<typeof setInterval> | null = null

function startTimer(seconds: number) {
  timer.value = seconds
  if (timerInterval) clearInterval(timerInterval)
  timerInterval = setInterval(() => {
    timer.value--
    if (timer.value <= 0 && timerInterval) {
      clearInterval(timerInterval)
    }
  }, 1000)
}

// Password login
async function handlePasswordLogin() {
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = 'Please fill in all fields'
    return
  }

  loading.value = true
  try {
    const res = await auth.login(email.value.trim(), password.value)
    if (res.success) {
      navigateTo('/')
    }
  } catch (err: any) {
    error.value = err?.data?.error?.message || 'Invalid credentials'
  } finally {
    loading.value = false
  }
}

// OTP login - send
async function handleSendOTP() {
  error.value = ''
  success.value = ''
  if (!email.value.trim()) {
    error.value = 'Please enter your email or phone'
    return
  }

  loading.value = true
  try {
    const res = await auth.sendLoginOTP(email.value.trim())
    if (res.success) {
      step.value = 'otp'
      startTimer(res.data.expires_in_seconds)
      success.value = 'OTP sent!'
    }
  } catch (err: any) {
    error.value = err?.data?.error?.message || 'Failed to send OTP'
  } finally {
    loading.value = false
  }
}

// OTP login - verify
async function handleVerifyOTP() {
  error.value = ''
  success.value = ''
  if (!otp.value.trim() || otp.value.length !== 6) {
    error.value = 'Please enter a valid 6-digit OTP'
    return
  }

  loading.value = true
  try {
    const res = await auth.verifyLoginOTP(email.value.trim(), otp.value.trim())
    if (res.success) {
      navigateTo('/')
    }
  } catch (err: any) {
    error.value = err?.data?.error?.message || 'Invalid OTP'
  } finally {
    loading.value = false
  }
}

function switchMode() {
  mode.value = mode.value === 'password' ? 'otp' : 'password'
  step.value = 'form'
  error.value = ''
  success.value = ''
  otp.value = ''
  password.value = ''
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>

<template>
  <UCard>
    <template #header>
      <div class="text-center">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">Welcome Back</h2>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in to your account</p>
      </div>
    </template>

    <!-- Error -->
    <div v-if="error" class="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
      <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
    </div>

    <!-- Success -->
    <div v-if="success" class="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
      <p class="text-sm text-green-600 dark:text-green-400">{{ success }}</p>
    </div>

    <!-- Password Login -->
    <form v-if="mode === 'password'" @submit.prevent="handlePasswordLogin" class="space-y-4">
      <UFormField label="Email">
        <UInput
          v-model="email"
          type="email"
          placeholder="you@example.com"
          size="lg"
          icon="i-lucide-mail"
          :disabled="loading"
        />
      </UFormField>

      <UFormField label="Password">
        <UInput
          v-model="password"
          type="password"
          placeholder="Your password"
          size="lg"
          icon="i-lucide-lock"
          :disabled="loading"
        />
      </UFormField>

      <UButton type="submit" block size="lg" :loading="loading">
        Sign In
      </UButton>
    </form>

    <!-- OTP Login -->
    <div v-else>
      <!-- Step 1: Enter email -->
      <form v-if="step === 'form'" @submit.prevent="handleSendOTP" class="space-y-4">
        <UFormField label="Email or Phone">
          <UInput
            v-model="email"
            placeholder="you@example.com"
            size="lg"
            icon="i-lucide-mail"
            :disabled="loading"
          />
        </UFormField>

        <UButton type="submit" block size="lg" :loading="loading">
          Send OTP
        </UButton>
      </form>

      <!-- Step 2: Enter OTP -->
      <form v-else @submit.prevent="handleVerifyOTP" class="space-y-4">
        <UFormField label="Verification Code">
          <UInput
            v-model="otp"
            placeholder="000000"
            size="lg"
            maxlength="6"
            icon="i-lucide-shield-check"
            :disabled="loading"
            class="text-center tracking-widest text-lg"
          />
        </UFormField>

        <div v-if="timer > 0" class="text-center text-sm text-gray-500 dark:text-gray-400">
          Expires in {{ Math.floor(timer / 60) }}:{{ String(timer % 60).padStart(2, '0') }}
        </div>

        <UButton type="submit" block size="lg" :loading="loading" :disabled="otp.length !== 6">
          Verify & Sign In
        </UButton>

        <div class="text-center">
          <UButton variant="ghost" size="sm" @click="step = 'form'" :disabled="loading">
            Back
          </UButton>
        </div>
      </form>
    </div>

    <!-- Mode Switcher -->
    <div class="mt-4 text-center">
      <UButton variant="link" size="sm" @click="switchMode">
        {{ mode === 'password' ? 'Sign in with OTP instead' : 'Sign in with password instead' }}
      </UButton>
    </div>

    <template #footer>
      <p class="text-center text-sm text-gray-500 dark:text-gray-400">
        Don't have an account?
        <NuxtLink to="/auth/signup" class="text-primary font-medium hover:underline">
          Sign up
        </NuxtLink>
      </p>
    </template>
  </UCard>
</template>
