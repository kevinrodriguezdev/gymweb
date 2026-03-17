<template>
  <div class="space-y-6">
    <!-- Greeting -->
    <div>
      <h2 class="text-2xl font-bold">{{ greetingText }}</h2>
      <p class="text-text-secondary text-sm mt-1">{{ todayFormatted }}</p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-3 gap-3">
      <div class="bg-brand-surface rounded-2xl p-4 border border-brand-border text-center">
        <p class="text-2xl font-bold text-accent text-glow">{{ thisWeekCount }}</p>
        <p class="text-xs text-text-secondary mt-1">Esta semana</p>
      </div>
      <div class="bg-brand-surface rounded-2xl p-4 border border-brand-border text-center">
        <p class="text-2xl font-bold text-accent text-glow">{{ currentStreak }}</p>
        <p class="text-xs text-text-secondary mt-1">🔥 Racha</p>
      </div>
      <div class="bg-brand-surface rounded-2xl p-4 border border-brand-border text-center">
        <p class="text-2xl font-bold text-accent text-glow">{{ formattedVolume }}</p>
        <p class="text-xs text-text-secondary mt-1">Vol. total (kg)</p>
      </div>
    </div>

    <!-- Today's Workout -->
    <div class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold flex items-center gap-2">
          <span>📅</span> Entrenamiento de Hoy
        </h3>
        <span class="text-xs px-2 py-1 rounded-full" :class="todayExercises.length > 0 ? 'bg-accent-muted text-accent' : 'bg-brand-elevated text-text-secondary'">
          {{ todayDayName }}
        </span>
      </div>

      <div v-if="todayExercises.length > 0" class="space-y-2">
        <div
          v-for="(ex, i) in todayExercises"
          :key="i"
          class="flex items-center gap-3 p-3 bg-brand-elevated rounded-xl border border-brand-border/50 hover:border-accent/30 transition-colors"
        >
          <span class="text-xl">{{ getExerciseIcon(ex.exerciseId) }}</span>
          <div class="flex-1">
            <p class="text-sm font-medium">{{ getExerciseName(ex.exerciseId) }}</p>
            <p class="text-xs text-text-secondary">{{ ex.sets }} series × {{ ex.reps }} reps</p>
          </div>
        </div>

        <router-link
          to="/workout"
          class="mt-4 w-full flex items-center justify-center gap-2 bg-accent hover:bg-accent-light text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 glow-accent hover:scale-[1.02] active:scale-[0.98]"
        >
          <span class="text-lg">💪</span>
          Empezar Entrenamiento
        </router-link>
      </div>

      <div v-else class="text-center py-6">
        <p class="text-4xl mb-2">😴</p>
        <p class="text-text-secondary text-sm">Día de descanso</p>
        <p class="text-text-muted text-xs mt-1">O no tienes una rutina activa</p>
        <router-link
          to="/routines"
          class="inline-block mt-3 text-accent text-sm hover:underline"
        >
          Crear rutina →
        </router-link>
      </div>
    </div>

    <!-- Personal Records -->
    <div v-if="personalRecords.length > 0" class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
      <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>🏆</span> Records Personales
      </h3>
      <div class="space-y-2">
        <div
          v-for="pr in personalRecords.slice(0, 5)"
          :key="pr.exerciseId"
          class="flex items-center justify-between p-3 bg-brand-elevated rounded-xl border border-brand-border/50"
        >
          <p class="text-sm font-medium">{{ pr.name }}</p>
          <div class="text-right">
            <p class="text-sm font-bold text-accent">{{ pr.weight }} kg</p>
            <p class="text-xs text-text-secondary">× {{ pr.reps }} reps</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Failure Zones -->
    <div v-if="failureStats.length > 0" class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
      <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>⚠️</span> Donde más fallas
      </h3>
      <div class="space-y-2">
        <div
          v-for="stat in failureStats.slice(0, 5)"
          :key="stat.exerciseId"
          class="flex items-center justify-between p-3 bg-brand-elevated rounded-xl border border-brand-border/50"
        >
          <p class="text-sm font-medium">{{ stat.name }}</p>
          <div class="flex items-center gap-2">
            <div class="w-20 h-2 bg-brand-border rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="stat.failRate > 30 ? 'bg-danger' : stat.failRate > 15 ? 'bg-warning' : 'bg-success'"
                :style="{ width: stat.failRate + '%' }"
              />
            </div>
            <p class="text-xs font-medium" :class="stat.failRate > 30 ? 'text-danger' : 'text-text-secondary'">{{ stat.failRate.toFixed(0) }}%</p>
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

const greetingText = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return '¡Buenos días! 🌅'
  if (h < 18) return '¡Buenas tardes! ☀️'
  return '¡Buenas noches! 🌙'
})

const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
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
const failureStats = computed(() => workoutsStore.getFailureStats().filter(s => s.failRate > 0))

function getExerciseName(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.name : id
}

function getExerciseIcon(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.icon : '🏋️'
}
</script>
