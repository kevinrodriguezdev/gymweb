<template>
  <div class="max-w-screen-xl mx-auto px-6 pt-8 pb-8 space-y-12">
    <!-- Hero Progress Header -->
    <section class="relative">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span class="text-[#FF5F1F] font-headline font-bold text-sm tracking-[0.2em] uppercase mb-2 block">Performance Overview</span>
          <h2 class="text-6xl md:text-8xl font-headline font-black tracking-tighter uppercase leading-none">PROGRESS</h2>
        </div>
        <div class="flex gap-4">
          <div class="bg-surface-container-high p-4 min-w-[140px]">
            <p class="text-[10px] font-label font-bold text-on-surface-variant tracking-widest uppercase mb-1">Total Volume</p>
            <p class="text-3xl font-headline font-bold text-primary tracking-tight">{{ formattedVolume }}<span class="text-xs ml-1 text-on-surface-variant">KG</span></p>
          </div>
          <div class="bg-surface-container-high p-4 min-w-[140px]">
            <p class="text-[10px] font-label font-bold text-on-surface-variant tracking-widest uppercase mb-1">Streak</p>
            <p class="text-3xl font-headline font-bold text-primary tracking-tight">{{ workoutsStore.currentStreak }}<span class="text-xs ml-1 text-on-surface-variant">Days</span></p>
          </div>
        </div>
      </div>
    </section>

    <!-- No data -->
    <div v-if="workoutsStore.workouts.length === 0" class="text-center py-20">
      <span class="material-symbols-outlined text-surface-container-highest text-6xl">monitoring</span>
      <p class="text-on-surface-variant mt-4 font-headline font-bold uppercase tracking-tight text-xl">NO DATA YET</p>
      <p class="text-on-surface-variant text-sm mt-2">Complete some workouts to see your progress</p>
    </div>

    <template v-else>
      <!-- Chart & Bento Grid -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Main Chart Area -->
        <div class="lg:col-span-8 bg-surface-container-low p-8 relative overflow-hidden">
          <div class="flex justify-between items-start mb-8">
            <div>
              <h3 class="font-headline font-bold text-xl uppercase tracking-tight">Weight Progress</h3>
              <p class="text-on-surface-variant text-sm mt-1">
                <select
                  v-model="selectedExercise"
                  class="bg-transparent border-none text-on-surface-variant text-sm p-0 focus:outline-none focus:ring-0 cursor-pointer"
                >
                  <option value="">— Select Exercise —</option>
                  <optgroup v-for="group in exercisesStore.muscleGroups" :key="group" :label="group">
                    <option v-for="ex in exercisesStore.getByGroup(group)" :key="ex.id" :value="ex.id">
                      {{ ex.name }}
                    </option>
                  </optgroup>
                </select>
              </p>
            </div>
          </div>
          <!-- Chart -->
          <div v-if="selectedExercise && chartData" class="h-64">
            <Line :data="weightChartData" :options="chartOptions" />
          </div>
          <div v-else class="h-64 flex items-center justify-center text-on-surface-variant text-sm">
            <div class="text-center">
              <span class="material-symbols-outlined text-4xl text-surface-container-highest mb-2 block">show_chart</span>
              <span class="text-[10px] font-bold tracking-widest uppercase">Select an exercise to view trends</span>
            </div>
          </div>
        </div>

        <!-- Side Bento: PR Summary -->
        <div class="lg:col-span-4 grid grid-cols-1 gap-6">
          <div v-for="(pr, i) in personalRecords.slice(0, 2)" :key="pr.exerciseId" class="bg-surface-container-highest p-6 flex flex-col justify-between" :class="i === 0 ? 'border-l-4 border-primary' : 'border-l-4 border-white/20'">
            <div class="flex justify-between items-start">
              <span class="material-symbols-outlined" :class="i === 0 ? 'text-primary' : 'text-on-surface-variant'">fitness_center</span>
              <span class="text-[10px] font-bold px-2 py-1" :class="i === 0 ? 'text-primary bg-primary/10' : 'text-on-surface-variant bg-white/5'">{{ pr.name.toUpperCase() }}</span>
            </div>
            <div>
              <p class="text-4xl font-headline font-black tracking-tighter mt-4">{{ pr.weight }}<span class="text-sm font-normal text-on-surface-variant ml-1">KG</span></p>
              <p class="text-[10px] font-label font-bold text-on-surface-variant tracking-widest uppercase mt-1">Personal Record</p>
            </div>
          </div>
          <div v-if="personalRecords.length === 0" class="bg-surface-container-highest p-6 border-l-4 border-outline-variant flex items-center justify-center">
            <p class="text-[10px] font-bold tracking-widest uppercase text-on-surface-variant">No PRs yet</p>
          </div>
        </div>
      </section>

      <!-- Hall of Fame -->
      <section v-if="personalRecords.length > 0">
        <div class="flex items-center justify-between mb-8">
          <h3 class="font-headline font-black text-2xl uppercase tracking-tighter flex items-center gap-3">
            <span class="w-8 h-[2px] bg-primary"></span>
            Hall of Fame
          </h3>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            v-for="pr in personalRecords.slice(0, 4)"
            :key="pr.exerciseId"
            class="bg-surface-container-low p-5 group hover:bg-surface-container-high transition-all"
          >
            <p class="text-[10px] font-label font-bold text-on-surface-variant tracking-widest uppercase mb-4">{{ pr.name }}</p>
            <div class="flex items-baseline gap-1">
              <span class="text-3xl font-headline font-black text-on-surface group-hover:text-primary transition-colors">{{ pr.weight }}</span>
              <span class="text-xs text-on-surface-variant font-bold">kg</span>
            </div>
            <div class="mt-4 flex items-center gap-2 text-[10px] text-primary font-bold">
              <span class="material-symbols-outlined !text-sm">trending_up</span>
              {{ pr.reps }} reps
            </div>
          </div>
        </div>
      </section>

      <!-- Activity / Sessions -->
      <section class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- Calendar View -->
        <div class="lg:col-span-4">
          <div class="bg-surface-container-high p-6 h-full">
            <div class="flex items-center justify-between mb-6">
              <h4 class="font-headline font-bold text-sm tracking-widest uppercase">{{ currentMonthLabel }}</h4>
              <div class="flex gap-2">
                <span class="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-colors" @click="changeMonth(-1)">chevron_left</span>
                <span class="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-colors" @click="changeMonth(1)">chevron_right</span>
              </div>
            </div>
            <div class="grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-on-surface-variant uppercase mb-4">
              <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
            </div>
            <div class="grid grid-cols-7 gap-2">
              <div
                v-for="day in calendarDays"
                :key="day.key"
                class="aspect-square flex items-center justify-center text-xs"
                :class="day.hasWorkout ? 'bg-primary text-on-primary-fixed font-bold' : day.isCurrentMonth ? 'text-on-surface-variant' : 'text-zinc-700'"
              >
                {{ day.day }}
              </div>
            </div>
            <div class="mt-8 pt-8 border-t border-outline-variant/20">
              <div class="flex items-center gap-4">
                <div class="h-10 w-[2px] bg-primary"></div>
                <div>
                  <p class="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase">Current Performance</p>
                  <p class="text-xl font-headline font-black uppercase">{{ performanceLabel }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Session List -->
        <div class="lg:col-span-8 space-y-4">
          <h4 class="font-headline font-bold text-sm tracking-widest uppercase mb-4">Completed Sessions</h4>
          <div
            v-for="workout in workoutsStore.sortedWorkouts.slice(0, 5)"
            :key="workout.id"
            class="group bg-surface-container-low p-6 flex items-center justify-between hover:translate-x-2 transition-transform cursor-pointer"
          >
            <div class="flex items-center gap-6">
              <div class="bg-primary/10 p-3">
                <span class="material-symbols-outlined text-primary">fitness_center</span>
              </div>
              <div>
                <p class="font-headline font-bold uppercase tracking-tight">{{ workout.exercises.length }} Exercises</p>
                <p class="text-[10px] font-label font-bold text-on-surface-variant tracking-widest uppercase">{{ formatDateShort(workout.date) }} · {{ formatDuration(workout.duration) }}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-xl font-headline font-bold">{{ formatVolumeShort(getWorkoutVolume(workout)) }}<span class="text-[10px] text-on-surface-variant ml-1">KG</span></p>
              <p class="text-[10px] font-bold text-on-surface-variant uppercase">Volume</p>
            </div>
          </div>

          <router-link
            to="/history"
            class="block w-full py-4 border border-outline-variant/30 text-[10px] font-bold text-on-surface-variant uppercase tracking-[0.3em] hover:bg-surface-container-highest transition-colors text-center"
          >
            View Session History
          </router-link>
        </div>
      </section>

      <!-- Failure Analysis -->
      <section v-if="failureStats.length > 0">
        <div class="flex items-center justify-between mb-8">
          <h3 class="font-headline font-black text-2xl uppercase tracking-tighter flex items-center gap-3">
            <span class="w-8 h-[2px] bg-error"></span>
            Failure Analysis
          </h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="stat in failureStats"
            :key="stat.exerciseId"
            class="bg-surface-container-low p-5 group hover:bg-surface-container-high transition-all"
          >
            <div class="flex items-center justify-between mb-3">
              <p class="font-headline font-bold text-sm uppercase tracking-tight">{{ stat.name }}</p>
              <span
                class="text-[10px] font-bold px-2 py-1 rounded-sm"
                :class="stat.failRate > 30 ? 'bg-error/10 text-error' : stat.failRate > 15 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'"
              >
                {{ stat.failRate.toFixed(1) }}%
              </span>
            </div>
            <div class="w-full h-1 bg-surface-container-highest overflow-hidden">
              <div
                class="h-full transition-all duration-700"
                :class="stat.failRate > 30 ? 'bg-error' : stat.failRate > 15 ? 'bg-warning' : 'bg-success'"
                :style="{ width: Math.min(stat.failRate, 100) + '%' }"
              />
            </div>
            <p class="text-[10px] text-on-surface-variant mt-2 font-bold uppercase tracking-wider">
              {{ stat.failedSets }} of {{ stat.totalSets }} sets failed
            </p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js'
import { useWorkoutsStore } from '../stores/workouts'
import { useExercisesStore } from '../stores/exercises'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend)

const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()

const selectedExercise = ref('')
const calendarMonth = ref(new Date())

const chartData = computed(() => {
  if (!selectedExercise.value) return null
  return workoutsStore.getExerciseHistory(selectedExercise.value)
})

const personalRecords = computed(() => workoutsStore.getPersonalRecords())
const failureStats = computed(() => workoutsStore.getFailureStats())

const totalVolume = computed(() => workoutsStore.totalVolume)
const formattedVolume = computed(() => {
  if (totalVolume.value >= 1000000) return (totalVolume.value / 1000000).toFixed(1) + 'M'
  if (totalVolume.value >= 1000) return (totalVolume.value / 1000).toFixed(1) + 'K'
  return totalVolume.value.toString()
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      ticks: { color: '#adaaaa', font: { size: 10, family: 'Inter', weight: 700 } },
      grid: { color: 'rgba(255,255,255,0.03)' },
    },
    y: {
      ticks: { color: '#adaaaa', font: { size: 10, family: 'Inter', weight: 700 } },
      grid: { color: 'rgba(255,255,255,0.03)' },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1a1a1a',
      titleColor: '#ffffff',
      bodyColor: '#adaaaa',
      borderColor: '#484847',
      borderWidth: 1,
      cornerRadius: 2,
      padding: 10,
      titleFont: { family: 'Lexend', weight: 700 },
      bodyFont: { family: 'Inter' },
    },
  },
}

const weightChartData = computed(() => {
  if (!chartData.value) return null
  return {
    labels: chartData.value.map(d => {
      const date = new Date(d.date)
      return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    }),
    datasets: [{
      label: 'Max Weight (kg)',
      data: chartData.value.map(d => d.maxWeight),
      borderColor: '#FF5F1F',
      backgroundColor: 'rgba(255, 95, 31, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#FF5F1F',
      pointBorderColor: '#FF5F1F',
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 3,
    }],
  }
})

// Calendar logic
const currentMonthLabel = computed(() => {
  return calendarMonth.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()
})

function changeMonth(delta) {
  const d = new Date(calendarMonth.value)
  d.setMonth(d.getMonth() + delta)
  calendarMonth.value = d
}

const workoutDates = computed(() => {
  const dates = new Set()
  workoutsStore.workouts.forEach(w => {
    dates.add(new Date(w.date).toDateString())
  })
  return dates
})

const calendarDays = computed(() => {
  const year = calendarMonth.value.getFullYear()
  const month = calendarMonth.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  let startDow = firstDay.getDay() - 1
  if (startDow < 0) startDow = 6

  const days = []
  // Previous month padding
  const prevMonthLast = new Date(year, month, 0).getDate()
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevMonthLast - i
    days.push({ day: d, isCurrentMonth: false, hasWorkout: false, key: `prev-${d}` })
  }
  // Current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d)
    days.push({
      day: d,
      isCurrentMonth: true,
      hasWorkout: workoutDates.value.has(date.toDateString()),
      key: `curr-${d}`
    })
  }
  // Next month padding
  const remaining = 7 - (days.length % 7)
  if (remaining < 7) {
    for (let d = 1; d <= remaining; d++) {
      days.push({ day: d, isCurrentMonth: false, hasWorkout: false, key: `next-${d}` })
    }
  }
  return days
})

const performanceLabel = computed(() => {
  const streak = workoutsStore.currentStreak
  if (streak >= 7) return 'ON FIRE'
  if (streak >= 3) return 'STRONG'
  if (streak >= 1) return 'ACTIVE'
  return 'REST MODE'
})

function formatDateShort(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
}

function formatDuration(seconds) {
  if (!seconds) return '—'
  return Math.floor(seconds / 60) + ' Minutes'
}

function getWorkoutVolume(workout) {
  return workout.exercises.reduce((total, ex) => {
    return total + ex.sets.reduce((setTotal, s) => {
      return setTotal + (s.completed ? s.weight * s.reps : 0)
    }, 0)
  }, 0)
}

function formatVolumeShort(vol) {
  if (vol >= 1000) return (vol / 1000).toFixed(1) + 'k'
  return vol.toString()
}
</script>
