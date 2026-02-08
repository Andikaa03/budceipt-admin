<template>
  <div class="p-8">
    <!-- Header with Month Filter -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p class="text-[var(--text-secondary)]">Overview of your platform statistics</p>
      </div>
      <div class="flex items-center gap-3">
        <select v-model="selectedMonth" @change="fetchStats" class="input w-auto">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select v-model="selectedYear" @change="fetchStats" class="input w-auto">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-32">
      <div class="w-12 h-12 border-3 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <template v-else>
      <!-- Primary Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Total Users -->
        <div class="card card-gradient p-6 glow-purple">
          <div class="flex items-center justify-between mb-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
              <UsersIcon class="w-7 h-7 text-purple-400" />
            </div>
            <span class="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-3 py-1.5 rounded-full">
              +{{ stats.new_users_today }} today
            </span>
          </div>
          <p class="text-4xl font-bold text-white mb-1">{{ formatNumber(stats.total_users) }}</p>
          <p class="text-sm text-[var(--text-secondary)]">Total Users</p>
        </div>

        <!-- Premium Users -->
        <div class="card card-gradient p-6 glow-purple">
          <div class="flex items-center justify-between mb-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
              <Crown class="w-7 h-7 text-amber-400" />
            </div>
            <span class="badge badge-premium">Premium</span>
          </div>
          <p class="text-4xl font-bold text-white mb-1">{{ stats.premium_users }}</p>
          <p class="text-sm text-[var(--text-secondary)]">Premium Users</p>
        </div>

        <!-- Free Users -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-14 h-14 rounded-2xl bg-slate-500/10 flex items-center justify-center">
              <User class="w-7 h-7 text-slate-400" />
            </div>
            <span class="badge badge-free">Free</span>
          </div>
          <p class="text-4xl font-bold text-white mb-1">{{ stats.free_users }}</p>
          <p class="text-sm text-[var(--text-secondary)]">Free Users</p>
        </div>

        <!-- Verified Users -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-4">
            <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <BadgeCheck class="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <p class="text-4xl font-bold text-white mb-1">{{ stats.verified_users }}</p>
          <p class="text-sm text-[var(--text-secondary)]">Verified Users</p>
        </div>
      </div>

      <!-- Quota Usage Card -->
      <div class="card card-gradient p-8 mb-8 glow-blue">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <Sparkles class="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-white mb-1">Total AI Quota Usage</h2>
              <p class="text-sm text-[var(--text-secondary)]">{{ getMonthName(selectedMonth) }} {{ selectedYear }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-3xl font-bold text-white">{{ stats.quota_usage_percent }}%</p>
            <p class="text-sm text-[var(--text-secondary)]">of total limit</p>
          </div>
        </div>
        
        <!-- Progress Bar -->
        <div class="relative h-4 bg-[var(--bg-input)] rounded-full overflow-hidden mb-4">
          <div 
            class="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
            :style="{ width: Math.min(stats.quota_usage_percent, 100) + '%' }"
            :class="{
              'bg-gradient-to-r from-emerald-500 to-teal-500': stats.quota_usage_percent < 50,
              'bg-gradient-to-r from-amber-500 to-orange-500': stats.quota_usage_percent >= 50 && stats.quota_usage_percent < 80,
              'bg-gradient-to-r from-red-500 to-pink-500': stats.quota_usage_percent >= 80
            }"
          ></div>
        </div>

        <div class="flex items-center justify-between text-sm">
          <span class="text-[var(--text-secondary)]">
            <span class="text-white font-semibold">{{ formatNumber(stats.total_quota_used) }}</span> used
          </span>
          <span class="text-[var(--text-secondary)]">
            <span class="text-white font-semibold">{{ formatNumber(stats.total_quota_limit) }}</span> total limit
          </span>
        </div>
      </div>

      <!-- User Growth Stats -->
      <h2 class="text-xl font-bold text-white mb-4">User Growth</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <!-- Today -->
        <div class="card p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Clock class="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p class="text-2xl font-bold text-white">{{ stats.new_users_today }}</p>
              <p class="text-sm text-[var(--text-secondary)]">Today</p>
            </div>
          </div>
        </div>

        <!-- 7 Days -->
        <div class="card p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <UserPlus class="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p class="text-2xl font-bold text-white">{{ stats.new_users_last_7_days }}</p>
              <p class="text-sm text-[var(--text-secondary)]">Last 7 Days</p>
            </div>
          </div>
        </div>

        <!-- 30 Days -->
        <div class="card p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <UserPlus class="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p class="text-2xl font-bold text-white">{{ stats.new_users_last_30_days }}</p>
              <p class="text-sm text-[var(--text-secondary)]">Last 30 Days</p>
            </div>
          </div>
        </div>

        <!-- Month -->
        <div class="card p-6">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
              <UserPlus class="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <p class="text-2xl font-bold text-white">{{ stats.new_users_this_month }}</p>
              <p class="text-sm text-[var(--text-secondary)]">This Month</p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { adminApi } from '../api/admin'
import { Users as UsersIcon, Crown, User, BadgeCheck, Sparkles, UserPlus, Clock } from 'lucide-vue-next'

const loading = ref(true)
const stats = ref({
  total_users: 0,
  premium_users: 0,
  free_users: 0,
  verified_users: 0,
  new_users_today: 0,
  new_users_last_7_days: 0,
  new_users_last_30_days: 0,
  new_users_this_month: 0,
  total_quota_used: 0,
  total_quota_limit: 0,
  quota_usage_percent: 0
})

const now = new Date()
const selectedMonth = ref(now.getMonth() + 1)
const selectedYear = ref(now.getFullYear())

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

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num?.toString() || '0'
}

async function fetchStats() {
  loading.value = true
  try {
    const result = await adminApi.getStats(selectedMonth.value, selectedYear.value)
    if (!result.error) {
      stats.value = result
    }
  } catch (err) {
    console.error('Failed to fetch stats:', err)
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)
</script>
