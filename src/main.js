import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './style.css'
import { useAuthStore } from './stores/auth'
import { useExercisesStore } from './stores/exercises'
import { useRoutinesStore } from './stores/routines'
import { useWorkoutsStore } from './stores/workouts'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

const authStore = useAuthStore()
authStore.init().then(async () => {
  if (authStore.isAuthenticated) {
    await Promise.all([
      useExercisesStore().fetchExercises(),
      useRoutinesStore().fetchRoutines(),
      useWorkoutsStore().fetchWorkouts(),
    ])
  }
  app.mount('#app')
})
