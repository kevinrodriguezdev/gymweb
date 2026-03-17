<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold">📋 Mis Rutinas</h2>
      <button
        @click="showCreateModal = true"
        class="flex items-center gap-1.5 bg-accent hover:bg-accent-light text-white text-sm font-semibold py-2 px-4 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
      >
        <span>+</span> Nueva
      </button>
    </div>

    <!-- No routines -->
    <div v-if="routinesStore.routines.length === 0" class="text-center py-12">
      <p class="text-5xl mb-3">📋</p>
      <p class="text-text-secondary">No tienes rutinas creadas</p>
      <p class="text-text-muted text-sm mt-1">Crea tu primera rutina para empezar a entrenar</p>
      <button
        @click="showCreateModal = true"
        class="mt-4 bg-accent hover:bg-accent-light text-white font-semibold py-2 px-6 rounded-xl transition-all duration-200"
      >
        Crear Rutina
      </button>
    </div>

    <!-- Routine cards -->
    <div v-for="routine in routinesStore.routines" :key="routine.id" class="bg-brand-surface rounded-2xl border border-brand-border overflow-hidden">
      <!-- Routine Header -->
      <div class="p-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h3 class="font-semibold text-lg">{{ routine.name }}</h3>
          <span
            v-if="routine.id === routinesStore.activeRoutineId"
            class="text-xs bg-accent-muted text-accent px-2 py-0.5 rounded-full font-medium"
          >
            Activa
          </span>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="routine.id !== routinesStore.activeRoutineId"
            @click="routinesStore.setActive(routine.id)"
            class="text-xs text-text-secondary hover:text-accent transition-colors px-2 py-1"
          >
            Activar
          </button>
          <button
            @click="confirmDelete(routine.id)"
            class="text-text-muted hover:text-danger transition-colors p-1"
          >
            🗑️
          </button>
        </div>
      </div>

      <!-- Days Grid -->
      <div class="px-4 pb-4 space-y-2">
        <div
          v-for="day in routine.days"
          :key="day.name"
          class="bg-brand-elevated rounded-xl p-3 border border-brand-border/50"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium" :class="day.isRest ? 'text-text-muted' : ''">{{ day.name }}</span>
            <div class="flex items-center gap-2">
              <label class="flex items-center gap-1 text-xs text-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  :checked="day.isRest"
                  @change="toggleRest(routine.id, day.name, $event.target.checked)"
                  class="accent-accent w-3 h-3"
                />
                Descanso
              </label>
              <button
                v-if="!day.isRest"
                @click="openDayEditor(routine.id, day.name)"
                class="text-xs text-accent hover:text-accent-light transition-colors"
              >
                Editar
              </button>
            </div>
          </div>

          <div v-if="day.isRest" class="text-text-muted text-xs">😴 Día de descanso</div>
          <div v-else-if="day.exercises.length === 0" class="text-text-muted text-xs">Sin ejercicios asignados</div>
          <div v-else class="flex flex-wrap gap-1.5">
            <span
              v-for="(ex, i) in day.exercises"
              :key="i"
              class="text-xs bg-brand-dark px-2 py-1 rounded-lg text-text-secondary"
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
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" @click.self="showCreateModal = false">
          <div class="modal-content bg-brand-surface rounded-2xl border border-brand-border w-full max-w-md p-6 space-y-4">
            <h3 class="text-lg font-semibold">Nueva Rutina</h3>
            <input
              v-model="newRoutineName"
              placeholder="Nombre de la rutina..."
              class="w-full bg-brand-elevated border border-brand-border rounded-xl px-4 py-3 text-white placeholder-text-muted focus:outline-none focus:border-accent transition-colors"
              @keyup.enter="createRoutine"
            />
            <div class="flex gap-3">
              <button
                @click="showCreateModal = false"
                class="flex-1 bg-brand-elevated border border-brand-border text-text-secondary hover:text-white py-2.5 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                @click="createRoutine"
                :disabled="!newRoutineName.trim()"
                class="flex-1 bg-accent hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl transition-all"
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
        <div v-if="showDayEditor" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60" @click.self="closeDayEditor">
          <div class="modal-content bg-brand-surface rounded-t-2xl sm:rounded-2xl border border-brand-border w-full max-w-md max-h-[85vh] flex flex-col">
            <div class="p-5 border-b border-brand-border">
              <h3 class="text-lg font-semibold">{{ editingDay }} — Ejercicios</h3>
            </div>

            <div class="flex-1 overflow-y-auto p-5 space-y-4">
              <!-- Current exercises -->
              <div v-if="dayExercises.length > 0" class="space-y-2">
                <p class="text-xs text-text-secondary font-medium uppercase tracking-wider">Asignados</p>
                <div
                  v-for="(ex, i) in dayExercises"
                  :key="i"
                  class="flex items-center gap-3 p-3 bg-brand-elevated rounded-xl border border-brand-border/50"
                >
                  <div class="flex-1">
                    <p class="text-sm font-medium">{{ getExerciseName(ex.exerciseId) }}</p>
                    <div class="flex gap-2 mt-1">
                      <input
                        v-model.number="ex.sets"
                        type="number"
                        min="1"
                        class="w-14 bg-brand-dark border border-brand-border rounded-lg px-2 py-1 text-xs text-center text-white focus:outline-none focus:border-accent"
                        placeholder="Sets"
                      />
                      <span class="text-text-muted text-xs self-center">×</span>
                      <input
                        v-model.number="ex.reps"
                        type="number"
                        min="1"
                        class="w-14 bg-brand-dark border border-brand-border rounded-lg px-2 py-1 text-xs text-center text-white focus:outline-none focus:border-accent"
                        placeholder="Reps"
                      />
                    </div>
                  </div>
                  <button @click="dayExercises.splice(i, 1)" class="text-text-muted hover:text-danger transition-colors">✕</button>
                </div>
              </div>

              <!-- Add exercises -->
              <div>
                <p class="text-xs text-text-secondary font-medium uppercase tracking-wider mb-2">Añadir Ejercicio</p>
                <div class="space-y-1">
                  <div v-for="group in exercisesStore.muscleGroups" :key="group">
                    <button
                      @click="toggleGroup(group)"
                      class="w-full text-left text-sm font-medium py-2 px-3 rounded-lg hover:bg-brand-elevated transition-colors flex items-center justify-between"
                    >
                      <span>{{ group }}</span>
                      <span class="text-text-muted text-xs">{{ openGroup === group ? '▲' : '▼' }}</span>
                    </button>
                    <div v-if="openGroup === group" class="ml-2 space-y-1 mb-2">
                      <button
                        v-for="ex in exercisesStore.getByGroup(group)"
                        :key="ex.id"
                        @click="addExerciseToDay(ex)"
                        class="w-full text-left text-sm py-1.5 px-3 rounded-lg hover:bg-accent-muted hover:text-accent transition-colors flex items-center gap-2"
                      >
                        <span>{{ ex.icon }}</span>
                        <span>{{ ex.name }}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="p-5 border-t border-brand-border flex gap-3">
              <button @click="closeDayEditor" class="flex-1 bg-brand-elevated border border-brand-border text-text-secondary py-2.5 rounded-xl transition-colors hover:text-white">
                Cancelar
              </button>
              <button @click="saveDayExercises" class="flex-1 bg-accent hover:bg-accent-light text-white font-semibold py-2.5 rounded-xl transition-all">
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
