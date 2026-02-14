<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const auth = useAuth()

// State
const step = ref<'details' | 'otp'>('details')
const loading = ref(false)
const error = ref('')
const success = ref('')
const expiresIn = ref(0)

// Form fields
const name = ref('')
const identifier = ref('')
const otp = ref('')

// Timer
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

// Step 1: Initiate signup
async function handleSignup() {
  error.value = ''
  success.value = ''

  if (!name.value.trim() || !identifier.value.trim()) {
    error.value = 'Please fill in all fields'
    return
  }

  loading.value = true
  try {
    const res = await auth.initiateSignup(name.value.trim(), identifier.value.trim())
    if (res.success) {
      step.value = 'otp'
      expiresIn.value = res.data.expires_in_seconds
      startTimer(res.data.expires_in_seconds)
      success.value = 'OTP sent! Check your email or phone.'
    }
  } catch (err: any) {
    const msg = err?.data?.error?.message || err?.message || 'Something went wrong'
    error.value = msg
  } finally {
    loading.value = false
  }
}

// Step 2: Verify OTP
async function handleVerifyOTP() {
  error.value = ''
  success.value = ''

  if (!otp.value.trim() || otp.value.length !== 6) {
    error.value = 'Please enter a valid 6-digit OTP'
    return
  }

  loading.value = true
  try {
    const res = await auth.verifySignupOTP(identifier.value.trim(), otp.value.trim())
    if (res.success) {
      navigateTo('/')
    }
  } catch (err: any) {
    const msg = err?.data?.error?.message || err?.message || 'Invalid OTP'
    error.value = msg
  } finally {
    loading.value = false
  }
}

// Resend OTP
async function handleResend() {
  error.value = ''
  success.value = ''
  loading.value = true
  try {
    const res = await auth.initiateSignup(name.value.trim(), identifier.value.trim())
    if (res.success) {
      startTimer(res.data.expires_in_seconds)
      success.value = 'New OTP sent!'
      otp.value = ''
    }
  } catch (err: any) {
    const msg = err?.data?.error?.message || err?.message || 'Failed to resend OTP'
    error.value = msg
  } finally {
    loading.value = false
  }
}

function goBack() {
  step.value = 'details'
  otp.value = ''
  error.value = ''
  success.value = ''
  if (timerInterval) clearInterval(timerInterval)
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
})
</script>

<template>
  <UCard>
    <template #header>
      <div class="text-center">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
          {{ step === 'details' ? 'Create Account' : 'Verify OTP' }}
        </h2>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {{ step === 'details' ? 'Enter your details to get started' : `Enter the 6-digit code sent to ${identifier}` }}
        </p>
      </div>
    </template>

    <!-- Error Alert -->
    <div v-if="error" class="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
      <p class="text-sm text-red-600 dark:text-red-400">{{ error }}</p>
    </div>

    <!-- Success Alert -->
    <div v-if="success" class="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
      <p class="text-sm text-green-600 dark:text-green-400">{{ success }}</p>
    </div>

    <!-- Step 1: Details -->
    <form v-if="step === 'details'" @submit.prevent="handleSignup" class="space-y-4">
      <UFormField label="Full Name">
        <UInput
          v-model="name"
          placeholder="John Doe"
          size="lg"
          icon="i-lucide-user"
          :disabled="loading"
        />
      </UFormField>

      <UFormField label="Email or Phone">
        <UInput
          v-model="identifier"
          placeholder="you@example.com"
          size="lg"
          icon="i-lucide-mail"
          :disabled="loading"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        size="lg"
        :loading="loading"
      >
        Send OTP
      </UButton>
    </form>

    <!-- Step 2: OTP Verification -->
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
        Code expires in <span class="font-medium text-gray-700 dark:text-gray-300">{{ Math.floor(timer / 60) }}:{{ String(timer % 60).padStart(2, '0') }}</span>
      </div>
      <div v-else class="text-center text-sm text-red-500">
        OTP expired.
      </div>

      <UButton
        type="submit"
        block
        size="lg"
        :loading="loading"
        :disabled="otp.length !== 6"
      >
        Verify & Create Account
      </UButton>

      <div class="flex items-center justify-between">
        <UButton
          variant="ghost"
          size="sm"
          @click="goBack"
          :disabled="loading"
        >
          Back
        </UButton>
        <UButton
          variant="ghost"
          size="sm"
          @click="handleResend"
          :disabled="loading || timer > 0"
        >
          Resend OTP
        </UButton>
      </div>
    </form>

    <template #footer>
      <p class="text-center text-sm text-gray-500 dark:text-gray-400">
        Already have an account?
        <NuxtLink to="/auth/login" class="text-primary font-medium hover:underline">
          Sign in
        </NuxtLink>
      </p>
    </template>
  </UCard>
</template>
