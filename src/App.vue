<template>
  <div class="min-h-screen bg-brand-dark text-white flex flex-col">
    <!-- Header -->
    <header class="sticky top-0 z-40 glass px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-2xl">🔥</span>
        <h1 class="text-lg font-bold bg-gradient-to-r from-accent to-accent-light bg-clip-text text-transparent">
          GymTracker
        </h1>
      </div>
      <p class="text-xs text-text-secondary">{{ greeting }}</p>
    </header>

    <!-- Main content -->
    <main class="flex-1 overflow-y-auto pb-20 px-4 py-4">
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 z-50 glass border-t border-brand-border">
      <div class="flex items-center justify-around py-2 px-2 max-w-lg mx-auto">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 group"
          :class="$route.path === item.to ? 'text-accent' : 'text-text-secondary hover:text-white'"
        >
          <span class="text-xl transition-transform duration-200 group-hover:scale-110" :class="$route.path === item.to ? 'text-glow' : ''">
            {{ item.icon }}
          </span>
          <span class="text-[10px] font-medium">{{ item.label }}</span>
          <div v-if="$route.path === item.to" class="w-1 h-1 rounded-full bg-accent glow-accent-sm mt-0.5" />
        </router-link>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const navItems = [
  { to: '/', icon: '🏠', label: 'Inicio' },
  { to: '/routines', icon: '📋', label: 'Rutinas' },
  { to: '/workout', icon: '💪', label: 'Entrenar' },
  { to: '/progress', icon: '📊', label: 'Progreso' },
  { to: '/history', icon: '📜', label: 'Historial' },
]

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días 🌅'
  if (hour < 18) return 'Buenas tardes ☀️'
  return 'Buenas noches 🌙'
})
</script>
