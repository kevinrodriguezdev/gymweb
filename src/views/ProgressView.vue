<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold">📊 Progreso</h2>

    <!-- No data -->
    <div v-if="workoutsStore.workouts.length === 0" class="text-center py-12">
      <p class="text-5xl mb-3">📊</p>
      <p class="text-text-secondary">Aún no hay datos de entrenamiento</p>
      <p class="text-text-muted text-sm mt-1">Completa algunos entrenamientos para ver tu progreso</p>
    </div>

    <template v-else>
      <!-- Exercise Selector -->
      <div class="bg-brand-surface rounded-2xl p-4 border border-brand-border">
        <label class="text-sm text-text-secondary block mb-2">Seleccionar Ejercicio</label>
        <select
          v-model="selectedExercise"
          class="w-full bg-brand-elevated border border-brand-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent appearance-none cursor-pointer"
        >
          <option value="">— Todos —</option>
          <optgroup v-for="group in exercisesStore.muscleGroups" :key="group" :label="group">
            <option v-for="ex in exercisesStore.getByGroup(group)" :key="ex.id" :value="ex.id">
              {{ ex.icon }} {{ ex.name }}
            </option>
          </optgroup>
        </select>
      </div>

      <!-- Weight Chart -->
      <div v-if="selectedExercise && chartData" class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span>📈</span> Peso Máximo
        </h3>
        <div class="h-60">
          <Line :data="weightChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- Volume Chart -->
      <div v-if="selectedExercise && chartData" class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span>📦</span> Volumen por Sesión
        </h3>
        <div class="h-60">
          <Bar :data="volumeChartData" :options="chartOptions" />
        </div>
      </div>

      <!-- Personal Records -->
      <div class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span>🏆</span> Records Personales
        </h3>
        <div v-if="personalRecords.length === 0" class="text-center py-4 text-text-muted text-sm">
          Aún no hay records
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="(pr, i) in personalRecords"
            :key="pr.exerciseId"
            class="flex items-center gap-3 p-3 bg-brand-elevated rounded-xl border border-brand-border/50"
          >
            <span class="text-lg font-bold w-6 text-center" :class="i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-amber-600' : 'text-text-muted'">
              {{ i + 1 }}
            </span>
            <div class="flex-1">
              <p class="text-sm font-medium">{{ pr.name }}</p>
              <p class="text-xs text-text-secondary">{{ formatDate(pr.date) }}</p>
            </div>
            <div class="text-right">
              <p class="text-lg font-bold text-accent">{{ pr.weight }}<span class="text-xs text-text-secondary ml-0.5">kg</span></p>
              <p class="text-xs text-text-secondary">× {{ pr.reps }} reps</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Failure Analysis -->
      <div class="bg-brand-surface rounded-2xl p-5 border border-brand-border">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span>⚠️</span> Análisis de Fallos
        </h3>
        <div v-if="failureStats.length === 0" class="text-center py-4 text-text-muted text-sm">
          Sin datos de fallos
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="stat in failureStats"
            :key="stat.exerciseId"
            class="p-3 bg-brand-elevated rounded-xl border border-brand-border/50"
          >
            <div class="flex items-center justify-between mb-2">
              <p class="text-sm font-medium">{{ stat.name }}</p>
              <span
                class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="stat.failRate > 30 ? 'bg-danger/20 text-danger' : stat.failRate > 15 ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'"
              >
                {{ stat.failRate.toFixed(1) }}% fallos
              </span>
            </div>
            <div class="w-full h-2.5 bg-brand-dark rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-700"
                :class="stat.failRate > 30 ? 'bg-danger' : stat.failRate > 15 ? 'bg-warning' : 'bg-success'"
                :style="{ width: Math.min(stat.failRate, 100) + '%' }"
              />
            </div>
            <p class="text-xs text-text-muted mt-1">
              {{ stat.failedSets }} de {{ stat.totalSets }} series falladas
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Line, Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js'
import { useWorkoutsStore } from '../stores/workouts'
import { useExercisesStore } from '../stores/exercises'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Filler, Legend)

const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()

const selectedExercise = ref('')

const chartData = computed(() => {
  if (!selectedExercise.value) return null
  return workoutsStore.getExerciseHistory(selectedExercise.value)
})

const personalRecords = computed(() => workoutsStore.getPersonalRecords())
const failureStats = computed(() => workoutsStore.getFailureStats())

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    x: {
      ticks: { color: '#A0A0A0', font: { size: 10 } },
      grid: { color: 'rgba(255,255,255,0.05)' },
    },
    y: {
      ticks: { color: '#A0A0A0', font: { size: 10 } },
      grid: { color: 'rgba(255,255,255,0.05)' },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1A1A1A',
      titleColor: '#FFFFFF',
      bodyColor: '#A0A0A0',
      borderColor: '#333333',
      borderWidth: 1,
      cornerRadius: 8,
      padding: 10,
    },
  },
}

const weightChartData = computed(() => {
  if (!chartData.value) return null
  return {
    labels: chartData.value.map(d => {
      const date = new Date(d.date)
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
    }),
    datasets: [{
      label: 'Peso Máximo (kg)',
      data: chartData.value.map(d => d.maxWeight),
      borderColor: '#FF6B00',
      backgroundColor: 'rgba(255, 107, 0, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#FF6B00',
      pointBorderColor: '#FF6B00',
      pointRadius: 4,
      pointHoverRadius: 6,
    }],
  }
})

const volumeChartData = computed(() => {
  if (!chartData.value) return null
  return {
    labels: chartData.value.map(d => {
      const date = new Date(d.date)
      return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
    }),
    datasets: [{
      label: 'Volumen (kg)',
      data: chartData.value.map(d => d.totalVolume),
      backgroundColor: 'rgba(255, 107, 0, 0.5)',
      borderColor: '#FF6B00',
      borderWidth: 1,
      borderRadius: 6,
    }],
  }
})

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
}
</script>
