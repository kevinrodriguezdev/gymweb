<template>
  <div class="max-w-screen-xl mx-auto px-6 pb-8">
    <!-- Hero Profile Section -->
    <section class="mt-8 mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
      <div class="relative">
        <h1 class="font-headline text-6xl md:text-8xl font-black tracking-tighter uppercase leading-none text-surface-container-highest/30 absolute -top-10 -left-2 pointer-events-none select-none">ATHLETE</h1>
        <div class="relative z-10">
          <p class="font-label text-sm font-bold tracking-[0.2em] text-primary mb-2 uppercase">PRO MEMBER</p>
          <h2 class="font-headline text-5xl md:text-7xl font-extrabold tracking-tight uppercase">{{ userName }}</h2>
        </div>
      </div>
      <div class="flex flex-col gap-4 w-full md:w-auto">
        <button class="primary-gradient text-on-primary-fixed font-headline font-bold py-4 px-8 rounded-sm uppercase tracking-widest text-sm hover:opacity-90 transition-opacity active:scale-95 duration-150">
          EDIT PROFILE
        </button>
        <button class="bg-transparent border border-outline-variant/20 text-primary font-headline font-bold py-4 px-8 rounded-sm uppercase tracking-widest text-sm hover:bg-surface-container-highest transition-colors"
          @click="logout"
        >
          LOGOUT
        </button>
      </div>
    </section>

    <!-- Stats Grid (Bento Style) -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-12">
      <!-- Large Stat -->
      <div class="md:col-span-2 bg-surface-container-low p-8 flex flex-col justify-between relative overflow-hidden group">
        <div class="relative z-10">
          <p class="font-label text-xs font-bold tracking-widest text-on-surface-variant uppercase mb-1">TOTAL WORKOUT VOLUME</p>
          <div class="flex items-baseline gap-2">
            <span class="font-headline text-7xl font-black tracking-tighter text-on-background">{{ formattedVolume }}</span>
            <span class="font-label text-xl font-bold text-primary uppercase">KG</span>
          </div>
        </div>
        <div class="mt-12 h-2 w-full bg-surface-container-highest overflow-hidden">
          <div class="h-full primary-gradient w-[78%] shadow-[0_0_15px_rgba(255,95,31,0.4)]"></div>
        </div>
        <span class="material-symbols-outlined absolute -right-4 -bottom-4 text-[96px] text-surface-container-highest/20 rotate-12 group-hover:rotate-0 transition-transform duration-500">fitness_center</span>
      </div>

      <!-- Vertical Stat Cluster -->
      <div class="grid grid-cols-2 md:grid-cols-1 gap-3">
        <div class="bg-surface-container-high p-6 flex flex-col justify-center">
          <p class="font-label text-[10px] font-bold tracking-widest text-on-surface-variant uppercase mb-1">SESSION TIME</p>
          <span class="font-headline text-4xl font-extrabold text-on-background">{{ totalHours }}<span class="text-lg ml-1 text-primary">HRS</span></span>
        </div>
        <div class="bg-surface-container-high p-6 flex flex-col justify-center border-l-4 border-primary">
          <p class="font-label text-[10px] font-bold tracking-widest text-on-surface-variant uppercase mb-1">STREAK</p>
          <span class="font-headline text-4xl font-extrabold text-on-background">{{ currentStreak }}<span class="text-lg ml-1 text-primary">DAYS</span></span>
        </div>
      </div>
    </section>

    <!-- Navigation Menu -->
    <section class="space-y-3">
      <h3 class="font-headline text-xl font-bold tracking-tight uppercase mb-6 text-on-surface-variant">Account Management</h3>

      <a
        v-for="item in menuItems"
        :key="item.title"
        class="group flex items-center justify-between p-6 bg-surface-container-low hover:bg-surface-container-highest transition-all duration-300 cursor-pointer"
        :class="item.accent ? 'border-r-4 border-primary' : ''"
      >
        <div class="flex items-center gap-6">
          <span class="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">{{ item.icon }}</span>
          <div>
            <p class="font-headline font-bold text-lg tracking-tight uppercase">{{ item.title }}</p>
            <p class="font-body text-xs text-on-surface-variant">{{ item.description }}</p>
          </div>
        </div>
        <span class="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
      </a>
    </section>

    <!-- Footer Image -->
    <section class="mt-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-1000">
      <div class="h-48 w-full rounded-sm overflow-hidden relative bg-surface-container-highest">
        <div class="absolute inset-0 bg-gradient-to-t from-background to-transparent"></div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkoutsStore } from '../stores/workouts'
import { useAuthStore } from '../stores/auth'

const workoutsStore = useWorkoutsStore()
const authStore = useAuthStore()
const router = useRouter()

const userName = computed(() => authStore.user?.name?.toUpperCase() || 'ATHLETE')

const totalVolume = computed(() => workoutsStore.totalVolume)
const formattedVolume = computed(() => {
  if (totalVolume.value >= 1000000) return (totalVolume.value / 1000000).toFixed(0).toLocaleString()
  if (totalVolume.value >= 1000) return Math.round(totalVolume.value).toLocaleString()
  return totalVolume.value.toString()
})

const totalHours = computed(() => {
  const totalSeconds = workoutsStore.workouts.reduce((sum, w) => sum + (w.duration || 0), 0)
  return Math.floor(totalSeconds / 3600)
})

const currentStreak = computed(() => workoutsStore.currentStreak)

const menuItems = [
  { icon: 'track_changes', title: 'GOALS', description: 'Set and track performance benchmarks', accent: false },
  { icon: 'settings', title: 'SETTINGS', description: 'Preferences, notifications, and units', accent: false },
  { icon: 'privacy_tip', title: 'PRIVACY', description: 'Data usage and account visibility', accent: false },
  { icon: 'workspace_premium', title: 'SUBSCRIPTION', description: 'Premium tier active', accent: true },
]

function logout() {
  authStore.logout()
  router.push('/login')
}
</script>
