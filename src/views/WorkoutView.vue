<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold">💪 Entrenamiento</h2>

    <!-- Success Toast -->
    <transition name="page">
      <div v-if="showSuccess" class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-success/90 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg flex items-center gap-2">
        <span class="text-xl">🔥</span> ¡Entrenamiento guardado!
      </div>
    </transition>

    <!-- No active routine -->
    <div v-if="!routinesStore.activeRoutine" class="text-center py-12">
      <p class="text-5xl mb-3">📋</p>
      <p class="text-text-secondary">No tienes una rutina activa</p>
      <router-link to="/routines" class="inline-block mt-3 text-accent hover:underline">
        Ir a Rutinas →
      </router-link>
    </div>

    <!-- Rest day -->
    <div v-else-if="todayExercises.length === 0 && !isWorkoutActive" class="text-center py-12">
      <p class="text-5xl mb-3">😴</p>
      <p class="text-text-secondary text-lg">Hoy es día de descanso</p>
      <p class="text-text-muted text-sm mt-1">Descansa y recupera para la próxima sesión</p>
    </div>

    <!-- Workout in progress -->
    <template v-else>
      <!-- Timer / Status -->
      <div class="bg-brand-surface rounded-2xl p-4 border border-brand-border flex items-center justify-between">
        <div>
          <p class="text-sm text-text-secondary">{{ isWorkoutActive ? 'En progreso' : 'Listo para entrenar' }}</p>
          <p v-if="isWorkoutActive" class="text-xl font-bold text-accent font-mono text-glow">{{ formatTime(elapsedTime) }}</p>
        </div>
        <button
          v-if="!isWorkoutActive"
          @click="startWorkout"
          class="bg-accent hover:bg-accent-light text-white font-semibold py-2.5 px-6 rounded-xl transition-all duration-200 glow-accent hover:scale-105 active:scale-95 pulse-accent"
        >
          Empezar 🚀
        </button>
        <div v-else-if="showConfirmFinish" class="flex items-center gap-2">
          <button @click="confirmFinish" class="bg-danger hover:bg-red-600 text-white text-sm font-semibold py-2 px-4 rounded-xl transition-all">
            Confirmar ✓
          </button>
          <button @click="showConfirmFinish = false" class="bg-brand-elevated text-text-secondary text-sm py-2 px-4 rounded-xl transition-all hover:text-white">
            Cancelar
          </button>
        </div>
        <button
          v-else
          @click="showConfirmFinish = true"
          class="bg-danger hover:bg-red-600 text-white font-semibold py-2.5 px-6 rounded-xl transition-all duration-200"
        >
          Finalizar ✓
        </button>
      </div>

      <!-- Rest Timer -->
      <div v-if="restTimer > 0" class="bg-accent-muted rounded-2xl p-4 border border-accent/30 text-center">
        <p class="text-sm text-accent mb-1">⏱️ Descanso</p>
        <p class="text-3xl font-bold text-accent font-mono text-glow">{{ formatTime(restTimer) }}</p>
        <button
          @click="restTimer = 0"
          class="mt-2 text-xs text-text-secondary hover:text-white transition-colors"
        >
          Saltar
        </button>
      </div>

      <!-- Exercises List -->
      <div class="space-y-4">
        <div
          v-for="(exercise, exIndex) in workoutExercises"
          :key="exIndex"
          class="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden"
        >
          <!-- Exercise Header -->
          <div class="p-4 flex items-center gap-3 border-b border-brand-border/50">
            <span class="text-xl">{{ getExerciseIcon(exercise.exerciseId) }}</span>
            <div class="flex-1">
              <p class="font-semibold">{{ getExerciseName(exercise.exerciseId) }}</p>
              <p class="text-xs text-text-secondary">
                {{ exercise.sets.filter(s => s.completed).length }}/{{ exercise.sets.length }} sets completados
              </p>
            </div>
          </div>

          <!-- Sets -->
          <div class="p-4 space-y-2">
            <div class="grid grid-cols-12 gap-2 text-xs text-text-muted font-medium px-2 mb-1">
              <div class="col-span-2">SET</div>
              <div class="col-span-3">PESO (kg)</div>
              <div class="col-span-3">REPS</div>
              <div class="col-span-4 text-right">ESTADO</div>
            </div>

            <div
              v-for="(set, setIndex) in exercise.sets"
              :key="setIndex"
              class="grid grid-cols-12 gap-2 items-center p-2 rounded-xl transition-colors"
              :class="{
                'bg-success/10 border border-success/20': set.completed === true,
                'bg-danger/10 border border-danger/20': set.completed === false,
                'bg-brand-elevated border border-brand-border/50': set.completed === null,
              }"
            >
              <div class="col-span-2 text-sm font-medium text-text-secondary">{{ setIndex + 1 }}</div>
              <div class="col-span-3">
                <input
                  v-model.number="set.weight"
                  type="number"
                  step="0.5"
                  min="0"
                  class="w-full bg-brand-dark border border-brand-border rounded-lg px-2 py-1.5 text-sm text-center text-white focus:outline-none focus:border-accent"
                  :disabled="!isWorkoutActive"
                />
              </div>
              <div class="col-span-3">
                <input
                  v-model.number="set.reps"
                  type="number"
                  min="0"
                  class="w-full bg-brand-dark border border-brand-border rounded-lg px-2 py-1.5 text-sm text-center text-white focus:outline-none focus:border-accent"
                  :disabled="!isWorkoutActive"
                />
              </div>
              <div class="col-span-4 flex justify-end gap-1.5">
                <button
                  @click="markSet(exIndex, setIndex, true)"
                  :disabled="!isWorkoutActive"
                  class="w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all disabled:opacity-30"
                  :class="set.completed === true ? 'bg-success text-white' : 'bg-brand-dark text-text-muted hover:bg-success/20 hover:text-success'"
                >
                  ✓
                </button>
                <button
                  @click="markSet(exIndex, setIndex, false)"
                  :disabled="!isWorkoutActive"
                  class="w-9 h-9 rounded-lg flex items-center justify-center text-sm transition-all disabled:opacity-30"
                  :class="set.completed === false ? 'bg-danger text-white' : 'bg-brand-dark text-text-muted hover:bg-danger/20 hover:text-danger'"
                >
                  ✗
                </button>
              </div>
            </div>

            <!-- Add Set -->
            <button
              v-if="isWorkoutActive"
              @click="addSet(exIndex)"
              class="w-full text-center text-xs text-text-muted hover:text-accent py-2 transition-colors"
            >
              + Añadir serie
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import { useRoutinesStore } from '../stores/routines'
import { useWorkoutsStore } from '../stores/workouts'
import { useExercisesStore } from '../stores/exercises'

const routinesStore = useRoutinesStore()
const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()

const isWorkoutActive = ref(false)
const startTime = ref(null)
const elapsedTime = ref(0)
const restTimer = ref(0)
const workoutExercises = ref([])
const showConfirmFinish = ref(false)
const showSuccess = ref(false)

let timerInterval = null
let restInterval = null

const todayExercises = computed(() => routinesStore.getTodayExercises())

function startWorkout() {
  isWorkoutActive.value = true
  startTime.value = Date.now()
  workoutExercises.value = todayExercises.value.map(ex => ({
    exerciseId: ex.exerciseId,
    name: getExerciseName(ex.exerciseId),
    sets: Array.from({ length: ex.sets }, () => ({
      weight: 0,
      reps: ex.reps,
      completed: null,
    })),
  }))

  timerInterval = setInterval(() => {
    elapsedTime.value = Math.floor((Date.now() - startTime.value) / 1000)
  }, 1000)
}

function markSet(exIndex, setIndex, completed) {
  workoutExercises.value[exIndex].sets[setIndex].completed = completed
  // Start rest timer
  if (completed !== null) {
    restTimer.value = 90
    if (restInterval) clearInterval(restInterval)
    restInterval = setInterval(() => {
      restTimer.value--
      if (restTimer.value <= 0) {
        clearInterval(restInterval)
        restInterval = null
      }
    }, 1000)
  }
}

function addSet(exIndex) {
  const lastSet = workoutExercises.value[exIndex].sets.at(-1)
  workoutExercises.value[exIndex].sets.push({
    weight: lastSet?.weight || 0,
    reps: lastSet?.reps || 10,
    completed: null,
  })
}

function confirmFinish() {
  const workout = {
    duration: elapsedTime.value,
    exercises: workoutExercises.value.map(ex => ({
      exerciseId: ex.exerciseId,
      name: ex.name,
      sets: ex.sets.map(s => ({
        weight: s.weight,
        reps: s.reps,
        completed: s.completed === true,
      })),
    })),
  }
  workoutsStore.addWorkout(workout)

  // Reset
  isWorkoutActive.value = false
  elapsedTime.value = 0
  restTimer.value = 0
  workoutExercises.value = []
  showConfirmFinish.value = false
  if (timerInterval) clearInterval(timerInterval)
  if (restInterval) clearInterval(restInterval)

  // Show success toast
  showSuccess.value = true
  setTimeout(() => { showSuccess.value = false }, 2500)
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function getExerciseName(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.name : id
}

function getExerciseIcon(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.icon : '🏋️'
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (restInterval) clearInterval(restInterval)
})
</script>
