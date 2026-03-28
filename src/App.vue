<template>
  <div class="min-h-screen bg-surface text-on-surface flex flex-col">
    <!-- Top AppBar -->
    <header v-if="authStore.isAuthenticated" class="bg-surface sticky top-0 z-50">
      <div class="flex justify-between items-center w-full px-6 py-4 max-w-screen-xl mx-auto">
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-sm bg-surface-container-highest overflow-hidden flex items-center justify-center">
            <span class="material-symbols-outlined text-primary">person</span>
          </div>
          <h1 class="text-2xl font-black tracking-tighter text-[#FF5F1F] font-headline uppercase">KINETIC</h1>
        </div>
        <div class="flex items-center gap-6">
          <span class="material-symbols-outlined text-zinc-500 hover:text-primary transition-colors cursor-pointer">settings</span>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="flex-1 overflow-y-auto pb-24">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Bottom Navigation Bar -->
    <nav v-if="authStore.isAuthenticated" class="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-2 bg-surface-container-low/70 backdrop-blur-xl shadow-[0_-4px_40px_rgba(255,95,31,0.04)] rounded-t-sm">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex flex-col items-center justify-center px-3 py-2 transition-all duration-200 active:scale-90"
        :class="isActiveTab(item) ? 'text-[#FF5F1F] bg-surface-container-highest rounded-sm' : 'text-zinc-500 hover:bg-surface-container-highest hover:text-primary'"
      >
        <span class="material-symbols-outlined mb-1">{{ item.icon }}</span>
        <span class="font-label text-[10px] font-bold uppercase tracking-widest">{{ item.label }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const navItems = [
  { to: '/', icon: 'grid_view', label: 'Dashboard', paths: ['/'] },
  { to: '/workout', icon: 'fitness_center', label: 'Workouts', paths: ['/workout', '/routines'] },
  { to: '/progress', icon: 'monitoring', label: 'Progress', paths: ['/progress', '/history'] },
  { to: '/profile', icon: 'person', label: 'Profile', paths: ['/profile'] },
]

function isActiveTab(item) {
  return item.paths.includes(route.path)
}
</script>
