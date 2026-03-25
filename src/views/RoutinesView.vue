<template>
  <div class="max-w-screen-xl mx-auto px-6 pb-8">
    <!-- Hero -->
    <section class="mt-8 mb-10 flex items-end justify-between">
      <div>
        <p class="font-label text-xs font-bold tracking-[0.2em] text-primary uppercase mb-1">PROGRAMS</p>
        <h2 class="font-headline text-4xl md:text-5xl font-extrabold tracking-tight uppercase">Mis Rutinas</h2>
      </div>
      <button
        @click="showCreateModal = true"
        class="flex items-center gap-2 primary-gradient text-on-primary-fixed font-headline font-bold py-3 px-6 rounded-sm uppercase tracking-widest text-xs hover:opacity-90 transition-opacity active:scale-95 duration-150"
      >
        <span class="material-symbols-outlined text-lg">add</span> Nueva
      </button>
    </section>

    <!-- No routines -->
    <div v-if="routinesStore.routines.length === 0" class="text-center py-20">
      <span class="material-symbols-outlined text-6xl text-on-surface-variant/30 mb-4 block">list_alt</span>
      <p class="text-on-surface-variant font-headline text-lg">No tienes rutinas creadas</p>
      <p class="text-on-surface-variant/60 text-sm mt-1">Crea tu primera rutina para empezar a entrenar</p>
      <button
        @click="showCreateModal = true"
        class="mt-6 primary-gradient text-on-primary-fixed font-headline font-bold py-3 px-8 rounded-sm uppercase tracking-widest text-xs"
      >
        Crear Rutina
      </button>
    </div>

    <!-- Routine cards -->
    <div v-for="routine in routinesStore.routines" :key="routine.id" class="bg-surface-container-low mb-6 overflow-hidden">
      <!-- Routine Header -->
      <div class="p-5 flex items-center justify-between border-b border-outline-variant/10">
        <div class="flex items-center gap-4">
          <h3 class="font-headline font-bold text-xl tracking-tight uppercase">{{ routine.name }}</h3>
          <span
            v-if="routine.id === routinesStore.activeRoutineId"
            class="text-[10px] font-bold tracking-widest uppercase bg-primary/15 text-primary px-3 py-1 rounded-sm"
          >
            Activa
          </span>
        </div>
        <div class="flex items-center gap-3">
          <button
            v-if="routine.id !== routinesStore.activeRoutineId"
            @click="routinesStore.setActive(routine.id)"
            class="text-xs text-on-surface-variant hover:text-primary transition-colors font-label font-bold uppercase tracking-wider px-2 py-1"
          >
            Activar
          </button>
          <button
            @click="confirmDelete(routine.id)"
            class="text-on-surface-variant/40 hover:text-red-500 transition-colors p-1"
          >
            <span class="material-symbols-outlined text-lg">delete</span>
          </button>
        </div>
      </div>

      <!-- Days Grid -->
      <div class="p-5 space-y-2">
        <div
          v-for="day in routine.days"
          :key="day.name"
          class="bg-surface-container-high p-4 border-l-2 transition-colors"
          :class="day.isRest ? 'border-on-surface-variant/20' : 'border-primary'"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-headline font-bold uppercase tracking-tight" :class="day.isRest ? 'text-on-surface-variant/50' : ''">{{ day.name }}</span>
            <div class="flex items-center gap-3">
              <label class="flex items-center gap-1.5 text-xs text-on-surface-variant cursor-pointer font-label">
                <input
                  type="checkbox"
                  :checked="day.isRest"
                  @change="toggleRest(routine.id, day.name, $event.target.checked)"
                  class="accent-primary w-3 h-3"
                />
                Descanso
              </label>
              <button
                v-if="!day.isRest"
                @click="openDayEditor(routine.id, day.name)"
                class="text-xs text-primary hover:text-primary-fixed-dim transition-colors font-label font-bold uppercase tracking-wider"
              >
                Editar
              </button>
            </div>
          </div>

          <div v-if="day.isRest" class="text-on-surface-variant/40 text-xs font-label">
            <span class="material-symbols-outlined text-sm align-middle mr-1">bedtime</span> Día de descanso
          </div>
          <div v-else-if="day.exercises.length === 0" class="text-on-surface-variant/40 text-xs font-label">Sin ejercicios asignados</div>
          <div v-else class="flex flex-wrap gap-2">
            <span
              v-for="(ex, i) in day.exercises"
              :key="i"
              class="text-xs bg-surface-container-highest px-3 py-1.5 text-on-surface-variant font-label"
            >
              {{ getExerciseName(ex.exerciseId) }} ({{ ex.sets }}×{{ ex.reps }})
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Routine Modal -->
    <Teleport to="body">
      <transition name="modal">
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="showCreateModal = false">
          <div class="modal-content bg-surface-container-low border border-outline-variant/10 w-full max-w-md p-8 space-y-6">
            <h3 class="font-headline text-xl font-bold tracking-tight uppercase">Nueva Rutina</h3>
            <input
              v-model="newRoutineName"
              placeholder="Nombre de la rutina..."
              class="w-full bg-surface-container-high border border-outline-variant/20 px-4 py-3 text-on-surface placeholder-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors font-body"
              @keyup.enter="createRoutine"
            />
            <div class="flex gap-3">
              <button
                @click="showCreateModal = false"
                class="flex-1 bg-surface-container-high border border-outline-variant/20 text-on-surface-variant hover:text-on-surface py-3 transition-colors font-headline font-bold uppercase tracking-widest text-xs"
              >
                Cancelar
              </button>
              <button
                @click="createRoutine"
                :disabled="!newRoutineName.trim()"
                class="flex-1 primary-gradient disabled:opacity-40 disabled:cursor-not-allowed text-on-primary-fixed font-headline font-bold py-3 uppercase tracking-widest text-xs transition-all"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- Day Editor Modal -->
    <Teleport to="body">
      <transition name="modal">
        <div v-if="showDayEditor" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm" @click.self="closeDayEditor">
          <div class="modal-content bg-surface-container-low border border-outline-variant/10 w-full max-w-md max-h-[85vh] flex flex-col">
            <div class="p-6 border-b border-outline-variant/10">
              <h3 class="font-headline text-xl font-bold tracking-tight uppercase">{{ editingDay }} — Ejercicios</h3>
            </div>

            <div class="flex-1 overflow-y-auto p-6 space-y-6">
              <!-- Current exercises -->
              <div v-if="dayExercises.length > 0" class="space-y-2">
                <p class="text-[10px] text-on-surface-variant font-label font-bold uppercase tracking-widest">Asignados</p>
                <div
                  v-for="(ex, i) in dayExercises"
                  :key="i"
                  class="flex items-center gap-3 p-4 bg-surface-container-high border-l-2 border-primary"
                >
                  <div class="flex-1">
                    <p class="text-sm font-headline font-bold tracking-tight">{{ getExerciseName(ex.exerciseId) }}</p>
                    <div class="flex gap-2 mt-2">
                      <input
                        v-model.number="ex.sets"
                        type="number"
                        min="1"
                        class="w-14 bg-surface-container-highest border border-outline-variant/20 px-2 py-1.5 text-xs text-center text-on-surface focus:outline-none focus:border-primary"
                        placeholder="Sets"
                      />
                      <span class="text-on-surface-variant/40 text-xs self-center">×</span>
                      <input
                        v-model.number="ex.reps"
                        type="number"
                        min="1"
                        class="w-14 bg-surface-container-highest border border-outline-variant/20 px-2 py-1.5 text-xs text-center text-on-surface focus:outline-none focus:border-primary"
                        placeholder="Reps"
                      />
                    </div>
                  </div>
                  <button @click="dayExercises.splice(i, 1)" class="text-on-surface-variant/40 hover:text-red-500 transition-colors">
                    <span class="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>
              </div>

              <!-- Add exercises -->
              <div>
                <p class="text-[10px] text-on-surface-variant font-label font-bold uppercase tracking-widest mb-3">Añadir Ejercicio</p>
                <div class="space-y-1">
                  <div v-for="group in exercisesStore.muscleGroups" :key="group">
                    <button
                      @click="toggleGroup(group)"
                      class="w-full text-left text-sm font-headline font-bold py-2.5 px-4 hover:bg-surface-container-high transition-colors flex items-center justify-between uppercase tracking-tight"
                    >
                      <span>{{ group }}</span>
                      <span class="material-symbols-outlined text-on-surface-variant text-sm">{{ openGroup === group ? 'expand_less' : 'expand_more' }}</span>
                    </button>
                    <div v-if="openGroup === group" class="ml-2 space-y-0.5 mb-2">
                      <button
                        v-for="ex in exercisesStore.getByGroup(group)"
                        :key="ex.id"
                        @click="addExerciseToDay(ex)"
                        class="w-full text-left text-sm py-2 px-4 hover:bg-primary/10 hover:text-primary transition-colors flex items-center gap-3 font-body"
                      >
                        <span class="material-symbols-outlined text-base">fitness_center</span>
                        <span>{{ ex.name }}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="p-6 border-t border-outline-variant/10 flex gap-3">
              <button @click="closeDayEditor" class="flex-1 bg-surface-container-high border border-outline-variant/20 text-on-surface-variant py-3 transition-colors hover:text-on-surface font-headline font-bold uppercase tracking-widest text-xs">
                Cancelar
              </button>
              <button @click="saveDayExercises" class="flex-1 primary-gradient text-on-primary-fixed font-headline font-bold py-3 uppercase tracking-widest text-xs transition-all">
                Guardar
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoutinesStore } from '../stores/routines'
import { useExercisesStore } from '../stores/exercises'

const routinesStore = useRoutinesStore()
const exercisesStore = useExercisesStore()

const showCreateModal = ref(false)
const newRoutineName = ref('')
const showDayEditor = ref(false)
const editingRoutineId = ref(null)
const editingDay = ref('')
const dayExercises = ref([])
const openGroup = ref(null)

function createRoutine() {
  if (!newRoutineName.value.trim()) return
  routinesStore.createRoutine(newRoutineName.value.trim())
  newRoutineName.value = ''
  showCreateModal.value = false
}

function confirmDelete(id) {
  if (confirm('¿Eliminar esta rutina?')) {
    routinesStore.deleteRoutine(id)
  }
}

function toggleRest(routineId, dayName, isRest) {
  routinesStore.updateRoutineDay(routineId, dayName, isRest ? [] : [], isRest)
}

function openDayEditor(routineId, dayName) {
  editingRoutineId.value = routineId
  editingDay.value = dayName
  const routine = routinesStore.routines.find(r => r.id === routineId)
  const day = routine?.days.find(d => d.name === dayName)
  dayExercises.value = day ? JSON.parse(JSON.stringify(day.exercises)) : []
  showDayEditor.value = true
}

function closeDayEditor() {
  showDayEditor.value = false
}

function toggleGroup(group) {
  openGroup.value = openGroup.value === group ? null : group
}

function addExerciseToDay(exercise) {
  dayExercises.value.push({
    exerciseId: exercise.id,
    sets: 3,
    reps: 10,
  })
}

function saveDayExercises() {
  routinesStore.updateRoutineDay(editingRoutineId.value, editingDay.value, dayExercises.value)
  showDayEditor.value = false
}

function getExerciseName(id) {
  const ex = exercisesStore.getById(id)
  return ex ? ex.name : id
}
</script>
