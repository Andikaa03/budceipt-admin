import { useAuthStore } from '../stores/auth'

const API_BASE = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api/v1/admin`
  : '/api/v1/admin'

async function fetchWithAuth(url, options = {}) {
  const authStore = useAuthStore()
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }
  
  if (authStore.token) {
    headers['Authorization'] = `Bearer ${authStore.token}`
  }
  
  const response = await fetch(url, { ...options, headers })
  
  if (response.status === 401) {
    authStore.logout()
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }
  
  return response
}

export const adminApi = {
  // Auth
  async requestCode(email) {
    const response = await fetch(`${API_BASE}/auth/request-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    })
    return response.json()
  },
  
  async verifyCode(email, code) {
    const response = await fetch(`${API_BASE}/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code })
    })
    return response.json()
  },

  // Dashboard Stats with month filter
  async getStats(month, year) {
    const params = new URLSearchParams({ month, year })
    const response = await fetchWithAuth(`${API_BASE}/stats?${params}`)
    return response.json()
  },
  
  // Users with month filter
  async getUsers(page = 1, limit = 20, search = '', tier = 'all', month, year) {
    const params = new URLSearchParams({ page, limit, search, tier, month, year })
    const response = await fetchWithAuth(`${API_BASE}/users?${params}`)
    return response.json()
  },
  
  async getUser(id) {
    const response = await fetchWithAuth(`${API_BASE}/users/${id}`)
    return response.json()
  },
  
  async upgradeUser(id) {
    const response = await fetchWithAuth(`${API_BASE}/users/${id}/upgrade`, { method: 'PUT' })
    return response.json()
  },
  
  async downgradeUser(id) {
    const response = await fetchWithAuth(`${API_BASE}/users/${id}/downgrade`, { method: 'PUT' })
    return response.json()
  },

  async deleteUser(id) {
    const response = await fetchWithAuth(`${API_BASE}/users/${id}`, { method: 'DELETE' })
    return response.json()
  }
}
