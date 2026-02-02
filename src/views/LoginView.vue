<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="card p-8 w-full max-w-md">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-2xl font-bold text-white tracking-wider mb-2">BUDCEIPT</h1>
        <p class="text-[var(--text-secondary)]">Admin Dashboard</p>
      </div>

      <!-- Step 1: Enter Email -->
      <div v-if="step === 'email'">
        <div class="mb-6">
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-2">
            Admin Email
          </label>
          <input
            v-model="email"
            type="email"
            class="input"
            placeholder="Enter your admin email"
            @keyup.enter="requestCode"
          />
        </div>
        <button 
          @click="requestCode" 
          :disabled="loading || !email"
          class="btn btn-primary w-full"
        >
          <span v-if="loading">Sending...</span>
          <span v-else>Request Verification Code</span>
        </button>
      </div>

      <!-- Step 2: Enter Code -->
      <div v-if="step === 'code'">
        <div class="mb-4">
          <p class="text-sm text-[var(--text-secondary)] mb-4">
            A verification code has been sent to <strong class="text-white">{{ email }}</strong>
          </p>
          <label class="block text-sm font-medium text-[var(--text-secondary)] mb-2">
            Verification Code
          </label>
          <input
            v-model="code"
            type="text"
            class="input text-center text-2xl tracking-[0.5em] font-mono"
            placeholder="000000"
            maxlength="6"
            @keyup.enter="verifyCode"
          />
        </div>
        <button 
          @click="verifyCode" 
          :disabled="loading || code.length !== 6"
          class="btn btn-primary w-full mb-3"
        >
          <span v-if="loading">Verifying...</span>
          <span v-else>Verify & Login</span>
        </button>
        <button 
          @click="step = 'email'" 
          class="btn btn-secondary w-full"
        >
          ← Back
        </button>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
        <p class="text-red-400 text-sm text-center">{{ error }}</p>
      </div>

      <!-- Success Message -->
      <div v-if="message" class="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
        <p class="text-green-400 text-sm text-center">{{ message }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { adminApi } from '../api/admin'

const router = useRouter()
const authStore = useAuthStore()

const step = ref('email')
const email = ref('')
const code = ref('')
const loading = ref(false)
const error = ref('')
const message = ref('')

async function requestCode() {
  if (!email.value) return
  
  loading.value = true
  error.value = ''
  message.value = ''
  
  try {
    const result = await adminApi.requestCode(email.value)
    if (result.error) {
      error.value = result.error
    } else {
      message.value = result.message || 'Code sent!'
      step.value = 'code'
    }
  } catch (err) {
    error.value = 'Failed to send code. Please try again.'
  } finally {
    loading.value = false
  }
}

async function verifyCode() {
  if (code.value.length !== 6) return
  
  loading.value = true
  error.value = ''
  
  try {
    const result = await adminApi.verifyCode(email.value, code.value)
    if (result.error) {
      error.value = result.error
    } else if (result.token) {
      authStore.setAuth(result.token, email.value)
      router.push('/')
    }
  } catch (err) {
    error.value = 'Verification failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
