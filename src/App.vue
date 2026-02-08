<template>
  <!-- Login page without sidebar -->
  <template v-if="$route.path === '/login'">
    <router-view />
  </template>

  <!-- Main layout with sidebar -->
  <div v-else class="min-h-screen flex bg-[var(--bg-body)]">
    <!-- Mobile Header -->
    <header class="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[var(--bg-card)] border-b border-[var(--border-color)] z-30 flex items-center justify-between px-4">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
          <Wallet class="w-4 h-4 text-white" />
        </div>
        <span class="font-bold text-white">Budceipt Admin</span>
      </div>
      <button @click="isSidebarOpen = !isSidebarOpen" class="p-2 text-[var(--text-secondary)] hover:text-white">
        <Menu v-if="!isSidebarOpen" class="w-6 h-6" />
        <X v-else class="w-6 h-6" />
      </button>
    </header>

    <!-- Sidebar Overlay -->
    <div 
      v-if="isSidebarOpen" 
      class="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
      @click="isSidebarOpen = false"
    ></div>

    <!-- Sidebar -->
    <aside 
      class="fixed left-0 top-0 h-full w-72 bg-[var(--bg-card)] border-r border-[var(--border-color)] z-40 transition-transform duration-300 lg:translate-x-0"
      :class="isSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Logo (Desktop) -->
      <div class="p-8 pb-6 hidden lg:block">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
            <Wallet class="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 class="text-lg font-bold text-white">Budceipt</h1>
            <p class="text-xs text-[var(--text-secondary)]">Admin Panel</p>
          </div>
        </div>
      </div>

      <!-- Mobile Menu Header -->
      <div class="p-6 lg:hidden flex items-center justify-between border-b border-[var(--border-color)] mb-4">
        <span class="font-bold text-white">Menu</span>
        <button @click="isSidebarOpen = false">
          <X class="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
      </div>
      
      <nav class="px-4 space-y-2 mt-4 lg:mt-0">
        <router-link 
          to="/" 
          class="nav-item group"
          :class="{ 'nav-item-active': $route.path === '/' }"
          @click="isSidebarOpen = false"
        >
          <div class="nav-icon" :class="$route.path === '/' ? 'bg-gradient-to-br from-purple-500 to-blue-600' : 'bg-[var(--bg-input)]'">
            <LayoutDashboard class="w-5 h-5" />
          </div>
          <span>Dashboard</span>
        </router-link>
        
        <router-link 
          to="/users" 
          class="nav-item group"
          :class="{ 'nav-item-active': $route.path === '/users' }"
          @click="isSidebarOpen = false"
        >
          <div class="nav-icon" :class="$route.path === '/users' ? 'bg-gradient-to-br from-green-500 to-teal-600' : 'bg-[var(--bg-input)]'">
            <Users class="w-5 h-5" />
          </div>
          <span>Users</span>
        </router-link>
      </nav>

      <!-- User Info -->
      <div class="absolute bottom-0 left-0 right-0 p-6 border-t border-[var(--border-color)] bg-[var(--bg-card)]">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
            {{ authStore.email?.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-white truncate">{{ authStore.email?.split('@')[0] }}</p>
            <p class="text-xs text-[var(--text-secondary)]">Administrator</p>
          </div>
        </div>
        <button @click="logout" class="btn btn-secondary w-full group">
          <LogOut class="w-4 h-4 mr-2 group-hover:text-red-400 transition-colors" />
          Sign Out
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 min-h-screen transition-all duration-300 ml-0 lg:ml-72 pt-16 lg:pt-0">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { LayoutDashboard, Users, LogOut, Wallet, Menu, X } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const isSidebarOpen = ref(false)

function logout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style>
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 0.75rem 1rem;
  border-radius: 0.875rem;
  color: var(--text-secondary);
  transition: all 0.2s ease;
  text-decoration: none;
}

.nav-item:hover {
  background-color: rgba(139, 92, 246, 0.1);
  color: var(--text-primary);
}

.nav-item-active {
  background-color: rgba(139, 92, 246, 0.15);
  color: white !important;
}

.nav-icon {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.625rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.nav-item:hover .nav-icon {
  transform: scale(1.05);
}
</style>
