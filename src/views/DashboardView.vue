<template>
  <div class="max-w-screen-xl mx-auto px-6 pt-4 pb-8 brutalist-grid">
    <!-- Hero Metrics Header -->
    <section class="mb-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span class="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary">DAILY SNAPSHOT</span>
          <h2 class="font-headline text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none mt-2">PERFORM</h2>
        </div>
        <div class="text-right">
          <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{{ todayFormatted }}</span>
        </div>
      </div>
    </section>

    <!-- Daily Summary Bento Grid -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
      <!-- This Week Workouts -->
      <div class="bg-surface-container-high p-6 flex flex-col justify-between min-h-[160px]">
        <div class="flex justify-between items-start">
          <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">WORKOUTS</span>
          <span class="material-symbols-outlined text-primary text-sm">fitness_center</span>
        </div>
        <div class="mt-4">
          <div class="font-headline text-4xl font-extrabold tracking-tight">{{ thisWeekCount }}</div>
          <div class="w-full h-1 bg-surface-container-highest mt-2">
            <div class="h-full bg-primary shadow-[0_0_8px_rgba(255,95,31,0.4)]" :style="{ width: Math.min((thisWeekCount / 5) * 100, 100) + '%' }"></div>
          </div>
          <div class="flex justify-between mt-1 text-[10px] font-bold uppercase text-on-surface-variant">
            <span>GOAL: 5</span>
            <span class="text-primary">{{ Math.min(Math.round((thisWeekCount / 5) * 100), 100) }}%</span>
          </div>
        </div>
      </div>

      <!-- Streak -->
      <div class="bg-surface-container-high p-6 flex flex-col justify-between min-h-[160px]">
        <div class="flex justify-between items-start">
          <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">STREAK</span>
          <span class="material-symbols-outlined text-primary text-sm">local_fire_department</span>
        </div>
        <div class="mt-4">
          <div class="font-headline text-4xl font-extrabold tracking-tight">{{ currentStreak }}</div>
          <div class="w-full h-1 bg-surface-container-highest mt-2">
            <div class="h-full bg-primary shadow-[0_0_8px_rgba(255,95,31,0.4)]" :style="{ width: Math.min((currentStreak / 14) * 100, 100) + '%' }"></div>
          </div>
          <div class="flex justify-between mt-1 text-[10px] font-bold uppercase text-on-surface-variant">
            <span>GOAL: 14 DAYS</span>
            <span class="text-primary">{{ Math.min(Math.round((currentStreak / 14) * 100), 100) }}%</span>
          </div>
        </div>
      </div>

      <!-- Total Volume -->
      <div class="bg-surface-container-high p-6 flex flex-col justify-between min-h-[160px]">
        <div class="flex justify-between items-start">
          <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">VOLUME</span>
          <span class="material-symbols-outlined text-primary text-sm">monitoring</span>
        </div>
        <div class="mt-4">
          <div class="font-headline text-4xl font-extrabold tracking-tight">{{ formattedVolume }}</div>
          <div class="w-full h-1 bg-surface-container-highest mt-2">
            <div class="h-full bg-primary shadow-[0_0_8px_rgba(255,95,31,0.4)] w-[72%]"></div>
          </div>
          <div class="flex justify-between mt-1 text-[10px] font-bold uppercase text-on-surface-variant">
            <span>TOTAL KG</span>
            <span class="text-primary">72%</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Dashboard Actions -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-3">
      <!-- Next Workout Card -->
      <div class="lg:col-span-8 group relative overflow-hidden bg-surface-container-low min-h-[400px]">
        <!-- Background decorative text -->
        <div class="absolute inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none">
          <span class="font-headline text-[10rem] font-black text-surface-container-highest/30 uppercase tracking-tighter select-none">WORKOUT</span>
        </div>
        <!-- Corner accent -->
        <div class="absolute top-0 right-0 w-32 h-32 border-r-4 border-t-4 border-primary opacity-20"></div>

        <div class="relative z-10 p-8 h-full flex flex-col justify-between">
          <div>
            <div v-if="todayExercises.length > 0" class="inline-block px-3 py-1 bg-primary text-on-primary-fixed text-[10px] font-black uppercase tracking-[0.2em] rounded-sm mb-4">
              UP NEXT
            </div>
            <div v-else class="inline-block px-3 py-1 bg-surface-container-highest text-on-surface-variant text-[10px] font-black uppercase tracking-[0.2em] rounded-sm mb-4">
              REST DAY
            </div>

            <h3 v-if="todayExercises.length > 0" class="font-headline text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] mb-4">
              {{ todayDayName.toUpperCase() }}<br/>
              <span class="text-primary">{{ todayExercises.length }} EXERCISES</span>
            </h3>
            <h3 v-else class="font-headline text-5xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] mb-4">
              RECOVERY<br/>
              <span class="text-primary">MODE</span>
            </h3>

            <div v-if="todayExercises.length > 0" class="flex gap-6">
              <div class="flex flex-col">
                <span class="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">EST. TIME</span>
                <span class="font-headline text-xl font-bold">{{ todayExercises.length * 12 }} MIN</span>
              </div>
              <div class="flex flex-col">
                <span class="font-label text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">EXERCISES</span>
                <span class="font-headline text-xl font-bold">{{ todayExercises.length }}</span>
              </div>
            </div>
          </div>

          <router-link
            v-if="todayExercises.length > 0"
            to="/workout"
            class="w-full md:w-fit px-12 py-5 primary-gradient text-on-primary-fixed font-headline font-black uppercase tracking-widest text-sm rounded-sm active:scale-95 transition-transform duration-200 flex items-center justify-center gap-3 mt-6"
          >
            START WORKOUT
            <span class="material-symbols-outlined">play_arrow</span>
          </router-link>
          <router-link
            v-else
            to="/routines"
            class="w-full md:w-fit px-12 py-5 bg-surface-container-highest text-on-surface-variant font-headline font-bold uppercase tracking-widest text-sm rounded-sm active:scale-95 transition-transform duration-200 flex items-center justify-center gap-3 mt-6 hover:text-primary"
          >
            VIEW ROUTINES
            <span class="material-symbols-outlined">chevron_right</span>
          </router-link>
        </div>
      </div>

      <!-- Recently Tracked Section -->
      <div class="lg:col-span-4 flex flex-col gap-3">
        <div class="bg-surface-container-high p-6 flex-1">
          <div class="flex justify-between items-center mb-6">
            <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">RECENT ACTIVITY</span>
            <router-link to="/history" class="text-primary font-label text-[10px] font-bold cursor-pointer hover:underline">VIEW ALL</router-link>
          </div>
          <div class="flex flex-col gap-4">
            <div
              v-for="pr in personalRecords.slice(0, 3)"
              :key="pr.exerciseId"
              class="flex items-center justify-between p-3 bg-surface-container-highest rounded-sm group hover:bg-surface-bright transition-colors"
            >
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 flex items-center justify-center bg-surface-container-low text-primary">
                  <span class="material-symbols-outlined">fitness_center</span>
                </div>
                <div>
                  <div class="font-headline text-sm font-bold uppercase tracking-tight">{{ pr.name }}</div>
                  <div class="font-label text-[10px] text-on-surface-variant">{{ pr.weight }} KG · {{ pr.reps }} REPS</div>
                </div>
              </div>
              <div class="text-right">
                <div class="font-label text-[10px] font-bold text-primary">PR</div>
              </div>
            </div>
            <div v-if="personalRecords.length === 0" class="text-center py-8">
              <span class="material-symbols-outlined text-surface-container-highest text-4xl">fitness_center</span>
              <p class="text-on-surface-variant text-xs mt-2 uppercase tracking-wider">No records yet</p>
            </div>
          </div>
        </div>

        <!-- Recovery Badge -->
        <div class="bg-surface-container-highest p-6 flex items-center justify-between">
          <div>
            <span class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">RECOVERY SCORE</span>
            <div class="font-headline text-2xl font-extrabold text-secondary">{{ recoveryScore }}%</div>
          </div>
          <div class="w-12 h-12 rounded-full border-2 border-secondary/20 flex items-center justify-center">
            <span class="material-symbols-outlined text-secondary">bolt</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoutinesStore } from '../stores/routines'
import { useWorkoutsStore } from '../stores/workouts'
import { useExercisesStore } from '../stores/exercises'

const routinesStore = useRoutinesStore()
const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()

const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const todayFormatted = computed(() => {
  const d = new Date()
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()
})

const todayDayName = computed(() => days[new Date().getDay()])
const todayExercises = computed(() => routinesStore.getTodayExercises())
const thisWeekCount = computed(() => workoutsStore.thisWeekWorkouts.length)
const currentStreak = computed(() => workoutsStore.currentStreak)
const totalVolume = computed(() => workoutsStore.totalVolume)
const formattedVolume = computed(() => {
  if (totalVolume.value >= 1000000) return (totalVolume.value / 1000000).toFixed(1) + 'M'
  if (totalVolume.value >= 1000) return (totalVolume.value / 1000).toFixed(1) + 'K'
  return totalVolume.value.toString()
})

const personalRecords = computed(() => workoutsStore.getPersonalRecords())

const recoveryScore = computed(() => {
  // Simple recovery logic based on recent training
  const recent = workoutsStore.thisWeekWorkouts.length
  if (recent === 0) return 100
  if (recent <= 2) return 88
  if (recent <= 4) return 65
  return 45
})
</script>
