import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useRoutinesStore = defineStore('routines', () => {
  const saved = localStorage.getItem('gymtracker-routines')
  const routines = ref(saved ? JSON.parse(saved) : [])

  const savedActiveId = localStorage.getItem('gymtracker-active-routine')
  const activeRoutineId = ref(savedActiveId || null)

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

  function createRoutine(name) {
    const routine = {
      id: 'routine-' + Date.now(),
      name,
      createdAt: new Date().toISOString(),
      days: days.map(d => ({ name: d, exercises: [], isRest: false })),
    }
    routines.value.push(routine)
    if (!activeRoutineId.value) {
      activeRoutineId.value = routine.id
    }
    save()
    return routine
  }

  function updateRoutineDay(routineId, dayName, exercises, isRest = false) {
    const routine = routines.value.find(r => r.id === routineId)
    if (!routine) return
    const day = routine.days.find(d => d.name === dayName)
    if (day) {
      day.exercises = exercises
      day.isRest = isRest
    }
    save()
  }

  function deleteRoutine(routineId) {
    routines.value = routines.value.filter(r => r.id !== routineId)
    if (activeRoutineId.value === routineId) {
      activeRoutineId.value = routines.value.length > 0 ? routines.value[0].id : null
    }
    save()
  }

  function setActive(routineId) {
    activeRoutineId.value = routineId
    localStorage.setItem('gymtracker-active-routine', routineId)
  }

  function save() {
    localStorage.setItem('gymtracker-routines', JSON.stringify(routines.value))
    if (activeRoutineId.value) {
      localStorage.setItem('gymtracker-active-routine', activeRoutineId.value)
    }
  }

  return {
    routines,
    activeRoutineId,
    activeRoutine,
    days,
    getTodayExercises,
    createRoutine,
    updateRoutineDay,
    deleteRoutine,
    setActive,
  }
})
