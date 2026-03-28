import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../lib/api'

export const useWorkoutsStore = defineStore('workouts', () => {
  const workouts = ref([])

  const sortedWorkouts = computed(() => {
    return [...workouts.value].sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const thisWeekWorkouts = computed(() => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    startOfWeek.setHours(0, 0, 0, 0)
    return workouts.value.filter(w => new Date(w.date) >= startOfWeek)
  })

  const currentStreak = computed(() => {
    if (workouts.value.length === 0) return 0
    const sorted = [...workouts.value].sort((a, b) => new Date(b.date) - new Date(a.date))
    let streak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() - i)
      const dateStr = checkDate.toISOString().split('T')[0]
      const hasWorkout = sorted.some(w => w.date.split('T')[0] === dateStr)
      if (hasWorkout) {
        streak++
      } else if (i > 0) {
        break
      }
    }
    return streak
  })

  const totalVolume = computed(() => {
    return workouts.value.reduce((total, w) => {
      return total + w.exercises.reduce((exTotal, ex) => {
        return exTotal + ex.sets.reduce((setTotal, s) => {
          return setTotal + (s.completed ? s.weight * s.reps : 0)
        }, 0)
      }, 0)
    }, 0)
  })

  async function fetchWorkouts() {
    const res = await api.get('/workout-sessions?per_page=1000')
    workouts.value = res.data.map(mapWorkout)
  }

  async function addWorkout(workout) {
    const res = await api.post('/workouts', {
      session_date: new Date().toISOString().split('T')[0],
      duration_seconds: workout.duration,
      exercises: workout.exercises.map(ex => ({
        exercise_id: ex.exerciseId,
        exercise_name: ex.name,
        sets: ex.sets.map(s => ({
          weight: s.weight,
          reps: s.reps,
          completed: s.completed,
        })),
      })),
    })
    const mapped = mapWorkout(res.data)
    workouts.value.push(mapped)
    return mapped
  }

  function mapWorkout(w) {
    return {
      id: w.id,
      date: w.session_date,
      duration: w.duration_seconds,
      exercises: (w.exercises || []).map(ex => ({
        exerciseId: ex.exercise_id,
        name: ex.exercise_name,
        sets: (ex.sets || []).map(s => ({
          weight: s.weight,
          reps: s.reps,
          completed: s.completed,
        })),
      })),
    }
  }

  function getExerciseHistory(exerciseId) {
    const history = []
    workouts.value.forEach(w => {
      w.exercises.forEach(ex => {
        if (ex.exerciseId === exerciseId) {
          const completedSets = ex.sets.filter(s => s.completed)
          if (completedSets.length > 0) {
            const maxWeight = Math.max(...completedSets.map(s => s.weight))
            const totalVol = completedSets.reduce((sum, s) => sum + s.weight * s.reps, 0)
            const maxReps = Math.max(...completedSets.map(s => s.reps))
            history.push({
              date: w.date,
              maxWeight,
              totalVolume: totalVol,
              maxReps,
              setsCompleted: completedSets.length,
              setsFailed: ex.sets.filter(s => !s.completed).length,
            })
          }
        }
      })
    })
    return history.sort((a, b) => new Date(a.date) - new Date(b.date))
  }

  function getFailureStats() {
    const stats = {}
    workouts.value.forEach(w => {
      w.exercises.forEach(ex => {
        if (!stats[ex.exerciseId]) {
          stats[ex.exerciseId] = { exerciseId: ex.exerciseId, name: ex.name, totalSets: 0, failedSets: 0 }
        }
        ex.sets.forEach(s => {
          stats[ex.exerciseId].totalSets++
          if (!s.completed) stats[ex.exerciseId].failedSets++
        })
      })
    })
    return Object.values(stats)
      .map(s => ({ ...s, failRate: s.totalSets > 0 ? (s.failedSets / s.totalSets) * 100 : 0 }))
      .sort((a, b) => b.failRate - a.failRate)
  }

  function getPersonalRecords() {
    const prs = {}
    workouts.value.forEach(w => {
      w.exercises.forEach(ex => {
        ex.sets.filter(s => s.completed).forEach(s => {
          if (!prs[ex.exerciseId] || s.weight > prs[ex.exerciseId].weight) {
            prs[ex.exerciseId] = {
              exerciseId: ex.exerciseId,
              name: ex.name,
              weight: s.weight,
              reps: s.reps,
              date: w.date,
            }
          }
        })
      })
    })
    return Object.values(prs).sort((a, b) => b.weight - a.weight)
  }

  return {
    workouts,
    sortedWorkouts,
    thisWeekWorkouts,
    currentStreak,
    totalVolume,
    fetchWorkouts,
    addWorkout,
    getExerciseHistory,
    getFailureStats,
    getPersonalRecords,
  }
})
