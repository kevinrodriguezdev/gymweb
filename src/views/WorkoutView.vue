<template>
  <div class="max-w-screen-xl mx-auto px-6 pt-8 pb-8">
    <!-- Success Toast -->
    <transition name="page">
      <div v-if="showSuccess" class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] primary-gradient text-on-primary-fixed px-6 py-3 rounded-sm font-headline font-bold shadow-lg flex items-center gap-2 uppercase tracking-tight">
        <span class="material-symbols-outlined">check_circle</span> WORKOUT SAVED
      </div>
    </transition>

    <!-- No active routine -->
    <div v-if="!routinesStore.activeRoutine" class="text-center py-20">
      <span class="material-symbols-outlined text-surface-container-highest text-6xl">list_alt</span>
      <p class="text-on-surface-variant mt-4 font-headline font-bold uppercase tracking-tight text-xl">NO ACTIVE ROUTINE</p>
      <router-link to="/routines" class="inline-block mt-4 text-primary hover:underline font-label text-sm font-bold uppercase tracking-widest">
        Go to Routines →
      </router-link>
    </div>

    <!-- Rest day -->
    <div v-else-if="todayExercises.length === 0 && !isWorkoutActive" class="text-center py-20">
      <span class="material-symbols-outlined text-surface-container-highest text-6xl">hotel</span>
      <p class="font-headline font-black text-3xl uppercase tracking-tighter mt-4">REST DAY</p>
      <p class="text-on-surface-variant text-sm mt-2">Recover and prepare for the next session</p>
    </div>

    <!-- Workout in progress -->
    <template v-else>
      <!-- Hero Editorial Section -->
      <section class="relative mb-12">
        <div class="absolute -left-12 top-0 opacity-10 pointer-events-none">
          <span class="font-headline text-[12rem] font-black leading-none tracking-tighter uppercase">PUSH</span>
        </div>
        <div class="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <span class="font-label text-primary font-bold tracking-[0.2em] text-xs uppercase mb-2 block">CURRENT SESSION</span>
            <h2 class="font-headline text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
              {{ isWorkoutActive ? 'TRAINING' : 'READY' }}<br/>
              <span class="text-zinc-800">{{ todayDayName.toUpperCase() }}</span>
            </h2>
          </div>
          <div class="flex flex-col items-end">
            <span class="font-label text-on-surface-variant font-bold text-[10px] tracking-widest uppercase mb-1">ELAPSED TIME</span>
            <span class="font-headline text-4xl font-bold tracking-tighter">{{ formatTime(elapsedTime) }}</span>
          </div>
        </div>
      </section>

      <!-- Overall Progress -->
      <section class="mb-12">
        <div class="flex justify-between items-end mb-3">
          <span class="font-label text-xs font-bold tracking-widest uppercase text-on-surface-variant">WORKOUT PROGRESS</span>
          <span class="font-headline text-2xl font-black text-primary italic">{{ completionPercent }}%</span>
        </div>
        <div class="h-2 w-full bg-surface-container-highest rounded-sm overflow-hidden p-[1px]">
          <div class="h-full primary-gradient shadow-[0_0_15px_rgba(255,95,31,0.4)] transition-all duration-500" :style="{ width: completionPercent + '%' }"></div>
        </div>
      </section>

      <!-- Start/Timer Bar -->
      <section v-if="!isWorkoutActive" class="mb-8">
        <button
          @click="startWorkout"
          class="w-full primary-gradient py-6 px-12 rounded-sm flex items-center justify-center gap-4 active:scale-95 duration-200 shadow-[0_10px_40px_rgba(255,95,31,0.2)] pulse-accent"
        >
          <span class="font-headline text-xl font-black text-on-primary-fixed tracking-tight uppercase">START WORKOUT</span>
          <span class="material-symbols-outlined text-on-primary-fixed">play_arrow</span>
        </button>
      </section>

      <!-- Rest Timer -->
      <section v-if="restTimer > 0" class="mb-8">
        <div class="bg-primary/10 border border-primary/20 rounded-sm p-6 text-center">
          <span class="font-label text-[10px] font-bold tracking-widest uppercase text-primary block mb-2">REST TIMER</span>
          <span class="font-headline text-5xl font-black text-primary tracking-tighter">{{ formatTime(restTimer) }}</span>
          <button @click="restTimer = 0" class="block mx-auto mt-3 text-on-surface-variant text-xs font-bold uppercase tracking-widest hover:text-primary transition-colors">
            SKIP
          </button>
        </div>
      </section>

      <!-- Exercises Bento Grid -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
        <template v-for="(exercise, exIndex) in workoutExercises" :key="exIndex">
          <!-- Main Exercise Card -->
          <div :class="exIndex === 0 ? 'md:col-span-8' : 'md:col-span-6'" class="bg-surface-container-low p-6 rounded-sm relative group overflow-hidden">
            <div class="absolute top-0 right-0 p-4">
              <span class="material-symbols-outlined text-primary text-4xl opacity-20 group-hover:opacity-100 transition-opacity">fitness_center</span>
            </div>
            <div class="flex flex-col h-full justify-between">
              <div>
                <div class="flex items-center gap-2 mb-4">
                  <span class="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/20">
                    {{ getMuscleGroup(exercise.exerciseId) }}
                  </span>
                </div>
                <h3 class="font-headline text-2xl md:text-3xl font-extrabold tracking-tighter uppercase mb-6">{{ exercise.name }}</h3>

                <!-- Sets Table -->
                <div class="space-y-3">
                  <div class="grid grid-cols-4 font-label text-[10px] tracking-widest text-zinc-500 uppercase pb-2 border-b border-outline-variant/10">
                    <span>SET</span>
                    <span>WEIGHT</span>
                    <span>REPS</span>
                    <span class="text-right">STATUS</span>
                  </div>
                  <div
                    v-for="(set, setIndex) in exercise.sets"
                    :key="setIndex"
                    class="grid grid-cols-4 items-center py-2"
                    :class="set.completed === null && isWorkoutActive ? 'bg-surface-container-highest -mx-2 px-2 rounded-sm border-l-2 border-primary' : 'border-b border-outline-variant/10'"
                  >
                    <span class="font-headline font-bold" :class="set.completed === null && isWorkoutActive ? 'text-primary' : ''">
                      {{ String(setIndex + 1).padStart(2, '0') }}
                    </span>
                    <span class="font-body font-bold">
                      <input
                        v-model.number="set.weight"
                        type="number"
                        step="0.5"
                        min="0"
                        :disabled="!isWorkoutActive"
                        class="w-16 bg-transparent border-none text-on-surface font-bold text-sm p-0 focus:outline-none focus:ring-0 disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <span class="text-xs text-zinc-500">KG</span>
                    </span>
                    <span class="font-body font-bold">
                      <input
                        v-model.number="set.reps"
                        type="number"
                        min="0"
                        :disabled="!isWorkoutActive"
                        class="w-12 bg-transparent border-none text-on-surface font-bold text-sm p-0 focus:outline-none focus:ring-0 disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    </span>
                    <div class="flex justify-end gap-1">
                      <template v-if="set.completed === true">
                        <span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">check_circle</span>
                      </template>
                      <template v-else-if="set.completed === false">
                        <span class="material-symbols-outlined text-error" style="font-variation-settings: 'FILL' 1;">cancel</span>
                      </template>
                      <template v-else-if="isWorkoutActive">
                        <button @click="markSet(exIndex, setIndex, true)" class="bg-primary text-on-primary-fixed text-[10px] font-black px-3 py-1 rounded-sm uppercase tracking-tighter active:scale-95 duration-150">
                          LOG
                        </button>
                        <button @click="markSet(exIndex, setIndex, false)" class="bg-surface-container-highest text-on-surface-variant text-[10px] font-black px-2 py-1 rounded-sm uppercase tracking-tighter active:scale-95 duration-150">
                          FAIL
                        </button>
                      </template>
                      <template v-else>
                        <span class="text-zinc-600">—</span>
                      </template>
                    </div>
                  </div>

                  <!-- Add Set -->
                  <button
                    v-if="isWorkoutActive"
                    @click="addSet(exIndex)"
                    class="w-full py-3 border border-outline-variant/20 hover:border-primary/50 text-xs font-bold tracking-widest uppercase transition-colors text-on-surface-variant hover:text-primary"
                  >
                    + ADD SET
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Side image card (only for first exercise) -->
          <div v-if="exIndex === 0" class="md:col-span-4 bg-surface-container-high rounded-sm overflow-hidden min-h-[300px] relative group flex flex-col justify-end">
            <div class="absolute inset-0 bg-surface-container-highest"></div>
            <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
            <div class="relative p-6">
              <span class="font-label text-[10px] tracking-widest text-primary font-bold uppercase block mb-1">INTENSITY FOCUS</span>
              <h4 class="font-headline text-2xl font-black uppercase tracking-tighter">{{ getMuscleGroup(exercise.exerciseId).toUpperCase() }}</h4>
            </div>
          </div>
        </template>
      </div>
    </template>

    <!-- Bottom Action: Finish Workout -->
    <div v-if="isWorkoutActive" class="fixed bottom-20 left-0 w-full z-[60] p-6 pointer-events-none">
      <div class="max-w-screen-xl mx-auto flex justify-center pointer-events-auto">
        <button
          v-if="!showConfirmFinish"
          @click="showConfirmFinish = true"
          class="primary-gradient w-full md:w-auto md:min-w-[400px] py-6 px-12 rounded-sm flex items-center justify-center gap-4 active:scale-95 duration-200 shadow-[0_10px_40px_rgba(255,95,31,0.2)]"
        >
          <span class="font-headline text-xl font-black text-on-primary-fixed tracking-tight uppercase">FINISH WORKOUT</span>
          <span class="material-symbols-outlined text-on-primary-fixed">sports_score</span>
        </button>
        <div v-else class="flex gap-3 w-full md:w-auto md:min-w-[400px]">
          <button
            @click="confirmFinish"
            class="flex-1 primary-gradient py-6 px-8 rounded-sm flex items-center justify-center gap-2 active:scale-95 duration-200"
          >
            <span class="font-headline text-lg font-black text-on-primary-fixed tracking-tight uppercase">CONFIRM</span>
            <span class="material-symbols-outlined text-on-primary-fixed">check</span>
          </button>
          <button
            @click="showConfirmFinish = false"
            class="flex-1 bg-surface-container-highest py-6 px-8 rounded-sm flex items-center justify-center active:scale-95 duration-200"
          >
            <span class="font-headline text-lg font-bold text-on-surface-variant tracking-tight uppercase">CANCEL</span>
          </button>
        </div>
      </div>
    </div>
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

const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const todayDayName = computed(() => days[new Date().getDay()])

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

const completionPercent = computed(() => {
  if (workoutExercises.value.length === 0) return 0
  const totalSets = workoutExercises.value.reduce((sum, ex) => sum + ex.sets.length, 0)
  const completedSets = workoutExercises.value.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed !== null).length, 0)
  return totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0
})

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

  isWorkoutActive.value = false
  elapsedTime.value = 0
  restTimer.value = 0
  workoutExercises.value = []
  showConfirmFinish.value = false
  if (timerInterval) clearInterval(timerInterval)
  if (restInterval) clearInterval(restInterval)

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

function getMuscleGroup(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.muscleGroup : 'GENERAL'
}

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (restInterval) clearInterval(restInterval)
})
</script>
