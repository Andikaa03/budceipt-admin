<template>
  <div class="p-8">
    <!-- Header with Month Filter -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-white mb-2">Users</h1>
        <p class="text-[var(--text-secondary)]">Manage users and view quota usage</p>
      </div>
      <div class="flex items-center gap-3">
        <select v-model="selectedMonth" @change="fetchUsers" class="input w-auto">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select v-model="selectedYear" @change="fetchUsers" class="input w-auto">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>

    <!-- Filters -->
    <div class="card p-5 mb-6">
      <div class="flex flex-wrap gap-4 items-center">
        <div class="flex-1 min-w-[280px]">
          <input 
            v-model="search"
            type="text"
            class="input"
            placeholder="Search by username or email..."
            @input="debounceSearch"
          />
        </div>

        <select v-model="tierFilter" @change="fetchUsers" class="input w-auto">
          <option value="all">All Tiers</option>
          <option value="free">Free</option>
          <option value="pro">Premium</option>
        </select>

        <button @click="fetchUsers" class="btn btn-secondary">
          Refresh
        </button>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="card p-5">
        <p class="text-sm text-[var(--text-secondary)] mb-1">Total Users</p>
        <p class="text-3xl font-bold text-white">{{ totalUsers }}</p>
      </div>
      <div class="card p-5">
        <p class="text-sm text-[var(--text-secondary)] mb-1">Current Page</p>
        <p class="text-3xl font-bold text-white">{{ page }} / {{ totalPages || 1 }}</p>
      </div>
      <div class="card p-5">
        <p class="text-sm text-[var(--text-secondary)] mb-1">Showing</p>
        <p class="text-3xl font-bold text-white">{{ users.length }} users</p>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="card p-16 text-center">
      <div class="w-12 h-12 border-3 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p class="text-[var(--text-secondary)]">Loading users...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="card p-16 text-center">
      <p class="text-red-400 mb-4">{{ error }}</p>
      <button @click="fetchUsers" class="btn btn-primary">Try Again</button>
    </div>

    <!-- Users Table -->
    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-[var(--bg-input)]/50">
            <tr>
              <th class="text-left px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">User</th>
              <th class="text-left px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">Tier</th>
              <th class="text-left px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">Quota ({{ getMonthName(selectedMonth) }})</th>
              <th class="text-left px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">Verified</th>
              <th class="text-left px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">Joined</th>
              <th class="text-right px-5 py-4 text-sm font-medium text-[var(--text-secondary)]">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border-color)]">
            <tr v-for="user in users" :key="user.id" class="hover:bg-[var(--bg-input)]/30 transition-colors">
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-white font-semibold">
                    {{ user.username?.charAt(0).toUpperCase() || 'U' }}
                  </div>
                  <div>
                    <p class="font-medium text-white">{{ user.username }}</p>
                    <p class="text-sm text-[var(--text-secondary)]">{{ user.email }}</p>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4">
                <span :class="user.tier === 'pro' ? 'badge-premium' : 'badge-free'" class="badge">
                  {{ user.tier === 'pro' ? 'Premium' : 'Free' }}
                </span>
              </td>
              <td class="px-5 py-4">
                <div class="flex items-center gap-3">
                  <div class="flex-1 bg-[var(--bg-input)] rounded-full h-2 w-28 overflow-hidden">
                    <div 
                      :style="{ width: getQuotaPercent(user) + '%' }"
                      :class="{
                        'bg-gradient-to-r from-emerald-500 to-teal-500': getQuotaPercent(user) < 50,
                        'bg-gradient-to-r from-amber-500 to-orange-500': getQuotaPercent(user) >= 50 && getQuotaPercent(user) < 80,
                        'bg-gradient-to-r from-red-500 to-pink-500': getQuotaPercent(user) >= 80
                      }"
                      class="h-full rounded-full transition-all"
                    ></div>
                  </div>
                  <span class="text-sm text-[var(--text-secondary)] whitespace-nowrap font-mono">
                    {{ user.monthly_quota_used || 0 }}/{{ user.monthly_quota_limit || 20 }}
                  </span>
                </div>
              </td>
              <td class="px-5 py-4">
                <span v-if="user.email_verified" class="text-emerald-400 flex items-center gap-1.5">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
                  Verified
                </span>
                <span v-else class="text-[var(--text-secondary)]">Pending</span>
              </td>
              <td class="px-5 py-4 text-sm text-[var(--text-secondary)]">
                {{ formatDate(user.created_at) }}
              </td>
              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-2">
                  <button 
                    v-if="user.tier !== 'pro'"
                    @click="upgradeUser(user)"
                    :disabled="actionLoading === user.id"
                    class="btn btn-success text-xs px-3 py-2"
                  >
                    {{ actionLoading === user.id ? '...' : 'Upgrade' }}
                  </button>
                  <button 
                    v-else
                    @click="downgradeUser(user)"
                    :disabled="actionLoading === user.id"
                    class="btn btn-secondary text-xs px-3 py-2"
                  >
                    {{ actionLoading === user.id ? '...' : 'Downgrade' }}
                  </button>
                  <button 
                    @click="deleteUser(user)"
                    :disabled="actionLoading === user.id"
                    class="btn btn-danger text-xs px-3 py-2"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="6" class="px-5 py-16 text-center text-[var(--text-secondary)]">
                No users found
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between px-5 py-4 border-t border-[var(--border-color)]">
        <button @click="prevPage" :disabled="page <= 1" class="btn btn-secondary text-sm">
          Previous
        </button>
        <span class="text-sm text-[var(--text-secondary)]">Page {{ page }} of {{ totalPages || 1 }}</span>
        <button @click="nextPage" :disabled="page >= totalPages" class="btn btn-secondary text-sm">
          Next
        </button>
      </div>
    </div>
  </div>

  <!-- Confirmation Modal -->
  <div v-if="confirmModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div class="card p-8 max-w-md w-full">
      <h3 class="text-xl font-bold text-white mb-4">{{ confirmModal.title }}</h3>
      <p class="text-[var(--text-secondary)] mb-8">{{ confirmModal.message }}</p>
      <div class="flex gap-3 justify-end">
        <button @click="confirmModal = null" class="btn btn-secondary">Cancel</button>
        <button 
          @click="confirmModal.action()"
          :class="confirmModal.type === 'danger' ? 'btn-danger' : 'btn-success'"
          class="btn"
        >
          {{ confirmModal.confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { adminApi } from '../api/admin'

const users = ref([])
const loading = ref(false)
const error = ref('')
const actionLoading = ref(null)

const page = ref(1)
const limit = ref(20)
const totalUsers = ref(0)
const totalPages = ref(1)
const search = ref('')
const tierFilter = ref('all')

const now = new Date()
const selectedMonth = ref(now.getMonth() + 1)
const selectedYear = ref(now.getFullYear())

const confirmModal = ref(null)

let searchTimeout = null

const months = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
]

const years = computed(() => {
  const current = now.getFullYear()
  return [current - 1, current, current + 1]
})

function getMonthName(month) {
  return months.find(m => m.value === month)?.label || ''
}

function debounceSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
    fetchUsers()
  }, 300)
}

async function fetchUsers() {
  loading.value = true
  error.value = ''
  
  try {
    const result = await adminApi.getUsers(
      page.value, 
      limit.value, 
      search.value, 
      tierFilter.value,
      selectedMonth.value,
      selectedYear.value
    )
    if (result.error) {
      error.value = result.error
    } else {
      users.value = result.users || []
      totalUsers.value = result.total || 0
      totalPages.value = result.total_pages || 1
    }
  } catch (err) {
    error.value = 'Failed to load users'
  } finally {
    loading.value = false
  }
}

function getQuotaPercent(user) {
  const used = user.monthly_quota_used || 0
  const userLimit = user.monthly_quota_limit || 20
  return Math.min(100, (used / userLimit) * 100)
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

function upgradeUser(user) {
  confirmModal.value = {
    title: 'Upgrade to Premium',
    message: `Upgrade "${user.username}" to Premium tier? Quota limit will increase to 200/month.`,
    confirmText: 'Upgrade',
    type: 'success',
    action: async () => {
      confirmModal.value = null
      actionLoading.value = user.id
      try {
        await adminApi.upgradeUser(user.id)
        fetchUsers()
      } finally {
        actionLoading.value = null
      }
    }
  }
}

function downgradeUser(user) {
  confirmModal.value = {
    title: 'Downgrade to Free',
    message: `Downgrade "${user.username}" to Free tier? Quota limit will decrease to 20/month.`,
    confirmText: 'Downgrade',
    type: 'danger',
    action: async () => {
      confirmModal.value = null
      actionLoading.value = user.id
      try {
        await adminApi.downgradeUser(user.id)
        fetchUsers()
      } finally {
        actionLoading.value = null
      }
    }
  }
}

function deleteUser(user) {
  confirmModal.value = {
    title: 'Delete User',
    message: `Delete "${user.username}"? This permanently removes ALL user data and cannot be undone.`,
    confirmText: 'Delete',
    type: 'danger',
    action: async () => {
      confirmModal.value = null
      actionLoading.value = user.id
      try {
        await adminApi.deleteUser(user.id)
        fetchUsers()
      } finally {
        actionLoading.value = null
      }
    }
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--
    fetchUsers()
  }
}

function nextPage() {
  if (page.value < totalPages.value) {
    page.value++
    fetchUsers()
  }
}

onMounted(fetchUsers)
</script>
