import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../lib/api'

export const useExercisesStore = defineStore('exercises', () => {
  const exercises = ref([])

  const muscleGroups = computed(() => {
    return [...new Set(exercises.value.map(e => e.muscleGroup))]
  })

  function getByGroup(group) {
    return exercises.value.filter(e => e.muscleGroup === group)
  }

  function getById(id) {
    return exercises.value.find(e => e.id === id)
  }

  async function fetchExercises() {
    const res = await api.get('/exercises')
    exercises.value = res.data.map(e => ({
      id: e.id,
      slug: e.slug,
      name: e.name,
      muscleGroup: e.muscle_group,
      icon: e.icon,
    }))
  }

  async function addExercise(exercise) {
    const res = await api.post('/exercises', {
      name: exercise.name,
      muscle_group: exercise.muscleGroup,
      icon: exercise.icon || '🏋️',
    })
    const mapped = {
      id: res.data.id,
      slug: res.data.slug,
      name: res.data.name,
      muscleGroup: res.data.muscle_group,
      icon: res.data.icon,
    }
    exercises.value.push(mapped)
    return mapped
  }

  return { exercises, muscleGroups, getByGroup, getById, fetchExercises, addExercise }
})
