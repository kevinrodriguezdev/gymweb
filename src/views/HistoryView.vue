<template>
  <div class="max-w-screen-xl mx-auto px-6 pb-8">
    <!-- Hero -->
    <section class="mt-8 mb-10">
      <p class="font-label text-xs font-bold tracking-[0.2em] text-primary uppercase mb-1">TRAINING LOG</p>
      <h2 class="font-headline text-4xl md:text-5xl font-extrabold tracking-tight uppercase">Historial</h2>
    </section>

    <!-- No data -->
    <div v-if="workoutsStore.sortedWorkouts.length === 0" class="text-center py-20">
      <span class="material-symbols-outlined text-6xl text-on-surface-variant/30 mb-4 block">history</span>
      <p class="text-on-surface-variant font-headline text-lg">No hay entrenamientos registrados</p>
      <p class="text-on-surface-variant/60 text-sm mt-1">Completa tu primer entrenamiento para verlo aquí</p>
    </div>

    <!-- Workout list -->
    <div v-else class="space-y-3">
      <div
        v-for="workout in workoutsStore.sortedWorkouts"
        :key="workout.id"
        class="bg-surface-container-low overflow-hidden group hover:translate-x-2 transition-all duration-300"
      >
        <!-- Workout Header -->
        <button
          @click="toggle(workout.id)"
          class="w-full p-5 flex items-center justify-between hover:bg-surface-container-high transition-colors"
        >
          <div class="text-left">
            <p class="font-headline font-bold text-lg tracking-tight uppercase">{{ formatDate(workout.date) }}</p>
            <p class="text-xs text-on-surface-variant font-label mt-1">
              {{ workout.exercises.length }} ejercicios · {{ formatDuration(workout.duration) }}
            </p>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-right">
              <p class="text-sm font-headline font-bold text-primary">{{ getWorkoutVolume(workout).toLocaleString() }} kg</p>
              <p class="text-[10px] text-on-surface-variant font-label uppercase tracking-widest">volumen</p>
            </div>
            <span class="material-symbols-outlined text-on-surface-variant transition-transform duration-200" :class="expandedId === workout.id ? 'rotate-180' : ''">expand_more</span>
          </div>
        </button>

        <!-- Expanded Details -->
        <transition name="expand">
          <div v-if="expandedId === workout.id" class="px-5 pb-5 space-y-3 border-t border-outline-variant/10 pt-4">
            <div
              v-for="(exercise, i) in workout.exercises"
              :key="i"
              class="bg-surface-container-high p-4 border-l-2 border-primary"
            >
              <div class="flex items-center justify-between mb-3">
                <p class="text-sm font-headline font-bold tracking-tight uppercase">{{ exercise.name }}</p>
                <span class="text-[10px] text-on-surface-variant font-label font-bold tracking-widest uppercase">
                  {{ exercise.sets.filter(s => s.completed).length }}/{{ exercise.sets.length }} completados
                </span>
              </div>
              <div class="space-y-1.5">
                <div
                  v-for="(set, si) in exercise.sets"
                  :key="si"
                  class="flex items-center gap-4 text-xs font-label"
                >
                  <span class="w-8 text-on-surface-variant/50 font-bold">S{{ si + 1 }}</span>
                  <span class="flex-1 text-on-surface">{{ set.weight }} kg × {{ set.reps }} reps</span>
                  <span class="material-symbols-outlined text-sm" :class="set.completed ? 'text-primary' : 'text-red-500'">
                    {{ set.completed ? 'check_circle' : 'cancel' }}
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
