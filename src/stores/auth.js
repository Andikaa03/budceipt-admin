import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('admin_token') || null)
  const email = ref(localStorage.getItem('admin_email') || null)

  const isAuthenticated = computed(() => !!token.value)

  function setAuth(newToken, newEmail) {
    token.value = newToken
    email.value = newEmail
    localStorage.setItem('admin_token', newToken)
    localStorage.setItem('admin_email', newEmail)
  }

  function logout() {
    token.value = null
    email.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_email')
  }

  return {
    token,
    email,
    isAuthenticated,
    setAuth,
    logout
  }
})
