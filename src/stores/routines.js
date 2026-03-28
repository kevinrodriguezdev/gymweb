import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../lib/api'

export const useRoutinesStore = defineStore('routines', () => {
  const routines = ref([])
  const activeRoutineId = ref(null)

  const activeRoutine = computed(() => {
    return routines.value.find(r => r.id === activeRoutineId.value) || null
  })

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

  function getTodayExercises() {
    if (!activeRoutine.value) return []
    const dayIndex = (new Date().getDay() + 6) % 7 // Monday = 0
    const dayName = days[dayIndex]
    const dayPlan = activeRoutine.value.days.find(d => d.name === dayName)
    return dayPlan ? dayPlan.exercises : []
  }

  async function fetchRoutines() {
    const res = await api.get('/routines')
    routines.value = res.data.map(mapRoutine)
    const active = res.data.find(r => r.is_active)
    activeRoutineId.value = active ? active.id : null
  }

  async function createRoutine(name) {
    const res = await api.post('/routines', { name })
    const mapped = mapRoutine(res.data)
    routines.value.push(mapped)
    if (!activeRoutineId.value) {
      await setActive(mapped.id)
    }
    return mapped
  }

  async function updateRoutineDay(routineId, dayName, exercises, isRest = false) {
    await api.put(`/routines/${routineId}/days/${encodeURIComponent(dayName)}`, {
      is_rest: isRest,
      exercises: exercises.map((ex, i) => ({
        exercise_id: ex.exerciseId,
        sets: ex.sets,
        reps: ex.reps,
        sort_order: i,
      })),
    })
    await fetchRoutines()
  }

  async function deleteRoutine(routineId) {
    await api.delete(`/routines/${routineId}`)
    routines.value = routines.value.filter(r => r.id !== routineId)
    if (activeRoutineId.value === routineId) {
      activeRoutineId.value = routines.value.length > 0 ? routines.value[0].id : null
    }
  }

  async function setActive(routineId) {
    await api.put(`/routines/${routineId}/activate`)
    activeRoutineId.value = routineId
  }

  function mapRoutine(r) {
    return {
      id: r.id,
      name: r.name,
      createdAt: r.created_at,
      days: (r.days || []).map(d => ({
        name: d.day_name,
        isRest: d.is_rest,
        exercises: (d.exercises || []).map(ex => ({
          exerciseId: ex.exercise_id,
          sets: ex.sets,
          reps: ex.reps,
        })),
      })),
    }
  }

  return {
    routines,
    activeRoutineId,
    activeRoutine,
    days,
    getTodayExercises,
    fetchRoutines,
    createRoutine,
    updateRoutineDay,
    deleteRoutine,
    setActive,
  }
})
