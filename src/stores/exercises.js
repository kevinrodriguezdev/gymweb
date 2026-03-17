import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useExercisesStore = defineStore('exercises', () => {
  const defaultExercises = [
    // Pecho
    { id: 'bench-press', name: 'Press Banca', muscleGroup: 'Pecho', icon: '🏋️' },
    { id: 'incline-press', name: 'Press Inclinado', muscleGroup: 'Pecho', icon: '🏋️' },
    { id: 'chest-fly', name: 'Aperturas', muscleGroup: 'Pecho', icon: '🦋' },
    { id: 'dips', name: 'Fondos', muscleGroup: 'Pecho', icon: '💪' },
    // Espalda
    { id: 'deadlift', name: 'Peso Muerto', muscleGroup: 'Espalda', icon: '🏗️' },
    { id: 'pull-up', name: 'Dominadas', muscleGroup: 'Espalda', icon: '🧗' },
    { id: 'barbell-row', name: 'Remo con Barra', muscleGroup: 'Espalda', icon: '🚣' },
    { id: 'lat-pulldown', name: 'Jalón al Pecho', muscleGroup: 'Espalda', icon: '⬇️' },
    // Piernas
    { id: 'squat', name: 'Sentadilla', muscleGroup: 'Piernas', icon: '🦵' },
    { id: 'leg-press', name: 'Prensa de Piernas', muscleGroup: 'Piernas', icon: '🦿' },
    { id: 'romanian-deadlift', name: 'Peso Muerto Rumano', muscleGroup: 'Piernas', icon: '🏗️' },
    { id: 'leg-curl', name: 'Curl Femoral', muscleGroup: 'Piernas', icon: '🦵' },
    { id: 'calf-raise', name: 'Elevación de Gemelos', muscleGroup: 'Piernas', icon: '🦶' },
    // Hombros
    { id: 'overhead-press', name: 'Press Militar', muscleGroup: 'Hombros', icon: '🏋️' },
    { id: 'lateral-raise', name: 'Elevaciones Laterales', muscleGroup: 'Hombros', icon: '🤸' },
    { id: 'face-pull', name: 'Face Pull', muscleGroup: 'Hombros', icon: '🔄' },
    // Brazos
    { id: 'bicep-curl', name: 'Curl de Bíceps', muscleGroup: 'Brazos', icon: '💪' },
    { id: 'tricep-pushdown', name: 'Extensión de Tríceps', muscleGroup: 'Brazos', icon: '📐' },
    { id: 'hammer-curl', name: 'Curl Martillo', muscleGroup: 'Brazos', icon: '🔨' },
    // Core
    { id: 'plank', name: 'Plancha', muscleGroup: 'Core', icon: '🧘' },
    { id: 'crunch', name: 'Crunch', muscleGroup: 'Core', icon: '🔄' },
    { id: 'leg-raise', name: 'Elevación de Piernas', muscleGroup: 'Core', icon: '🦵' },
  ]

  const saved = localStorage.getItem('gymtracker-exercises')
  const exercises = ref(saved ? JSON.parse(saved) : [...defaultExercises])

  const muscleGroups = computed(() => {
    return [...new Set(exercises.value.map(e => e.muscleGroup))]
  })

  function getByGroup(group) {
    return exercises.value.filter(e => e.muscleGroup === group)
  }

  function getById(id) {
    return exercises.value.find(e => e.id === id)
  }

  function addExercise(exercise) {
    const newExercise = {
      ...exercise,
      id: exercise.name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
    }
    exercises.value.push(newExercise)
    save()
    return newExercise
  }

  function save() {
    localStorage.setItem('gymtracker-exercises', JSON.stringify(exercises.value))
  }

  return { exercises, muscleGroups, getByGroup, getById, addExercise }
})
