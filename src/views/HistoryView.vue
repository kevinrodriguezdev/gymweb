<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold">📜 Historial</h2>

    <!-- No data -->
    <div v-if="workoutsStore.sortedWorkouts.length === 0" class="text-center py-12">
      <p class="text-5xl mb-3">📜</p>
      <p class="text-text-secondary">No hay entrenamientos registrados</p>
      <p class="text-text-muted text-sm mt-1">Completa tu primer entrenamiento para verlo aquí</p>
    </div>

    <!-- Workout list -->
    <div v-else class="space-y-3">
      <div
        v-for="workout in workoutsStore.sortedWorkouts"
        :key="workout.id"
        class="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden"
      >
        <!-- Workout Header -->
        <button
          @click="toggle(workout.id)"
          class="w-full p-4 flex items-center justify-between hover:bg-brand-hover transition-colors"
        >
          <div class="text-left">
            <p class="font-semibold">{{ formatDate(workout.date) }}</p>
            <p class="text-xs text-text-secondary mt-0.5">
              {{ workout.exercises.length }} ejercicios · {{ formatDuration(workout.duration) }}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <div class="text-right">
              <p class="text-sm font-bold text-accent">{{ getWorkoutVolume(workout).toLocaleString() }} kg</p>
              <p class="text-xs text-text-secondary">volumen</p>
            </div>
            <span class="text-text-muted transition-transform duration-200" :class="expandedId === workout.id ? 'rotate-180' : ''">▼</span>
          </div>
        </button>

        <!-- Expanded Details -->
        <transition name="expand">
          <div v-if="expandedId === workout.id" class="px-4 pb-4 space-y-3 border-t border-brand-border/50 pt-3">
            <div
              v-for="(exercise, i) in workout.exercises"
              :key="i"
              class="bg-brand-elevated rounded-xl p-3 border border-brand-border/50"
            >
              <div class="flex items-center justify-between mb-2">
                <p class="text-sm font-medium">{{ exercise.name }}</p>
                <span class="text-xs text-text-muted">
                  {{ exercise.sets.filter(s => s.completed).length }}/{{ exercise.sets.length }} ✓
                </span>
              </div>
              <div class="space-y-1">
                <div
                  v-for="(set, si) in exercise.sets"
                  :key="si"
                  class="flex items-center gap-3 text-xs"
                >
                  <span class="w-8 text-text-muted">S{{ si + 1 }}</span>
                  <span class="flex-1">{{ set.weight }} kg × {{ set.reps }} reps</span>
                  <span :class="set.completed ? 'text-success' : 'text-danger'">
                    {{ set.completed ? '✓' : '✗' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useWorkoutsStore } from '../stores/workouts'

const workoutsStore = useWorkoutsStore()
const expandedId = ref(null)

function toggle(id) {
  expandedId.value = expandedId.value === id ? null : id
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
}

function formatDuration(seconds) {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  return `${m} min`
}

function getWorkoutVolume(workout) {
  return workout.exercises.reduce((total, ex) => {
    return total + ex.sets.reduce((setTotal, s) => {
      return setTotal + (s.completed ? s.weight * s.reps : 0)
    }, 0)
  }, 0)
}
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to,
.expand-leave-from {
  max-height: 800px;
}
</style>
