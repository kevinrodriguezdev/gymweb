<template>
  <div class="min-h-screen flex items-center justify-center px-6">
    <div class="w-full max-w-md space-y-8">
      <div class="text-center">
        <h1 class="text-4xl font-black tracking-tighter text-primary font-headline uppercase">KINETIC</h1>
        <p class="text-on-surface-variant text-sm mt-2 font-label uppercase tracking-widest">Create your account</p>
      </div>

      <div v-if="error" class="bg-error/10 border border-error/20 text-error text-sm p-4 rounded-sm font-label">
        {{ error }}
      </div>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div>
          <label class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-2">Name</label>
          <input v-model="name" type="text" required
            class="w-full bg-surface-container-high border border-outline-variant/20 px-4 py-3 text-on-surface placeholder-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors font-body" />
        </div>
        <div>
          <label class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-2">Email</label>
          <input v-model="email" type="email" required
            class="w-full bg-surface-container-high border border-outline-variant/20 px-4 py-3 text-on-surface placeholder-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors font-body" />
        </div>
        <div>
          <label class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-2">Password</label>
          <input v-model="password" type="password" required minlength="8"
            class="w-full bg-surface-container-high border border-outline-variant/20 px-4 py-3 text-on-surface placeholder-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors font-body" />
        </div>
        <div>
          <label class="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-2">Confirm Password</label>
          <input v-model="passwordConfirmation" type="password" required
            class="w-full bg-surface-container-high border border-outline-variant/20 px-4 py-3 text-on-surface placeholder-on-surface-variant/40 focus:outline-none focus:border-primary transition-colors font-body" />
        </div>
        <button type="submit" :disabled="loading"
          class="w-full primary-gradient text-on-primary-fixed font-headline font-bold py-4 rounded-sm uppercase tracking-widest text-sm disabled:opacity-50">
          {{ loading ? 'LOADING...' : 'REGISTER' }}
        </button>
      </form>

      <p class="text-center text-on-surface-variant text-sm">
        Already have an account?
        <router-link to="/login" class="text-primary font-bold hover:underline">Login</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useExercisesStore } from '../stores/exercises'
import { useRoutinesStore } from '../stores/routines'
import { useWorkoutsStore } from '../stores/workouts'

const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const error = ref('')
const loading = ref(false)

async function handleRegister() {
  error.value = ''
  loading.value = true
  try {
    await authStore.register(name.value, email.value, password.value, passwordConfirmation.value)
    await Promise.all([
      useExercisesStore().fetchExercises(),
      useRoutinesStore().fetchRoutines(),
      useWorkoutsStore().fetchWorkouts(),
    ])
    router.push('/')
  } catch (e) {
    error.value = e.errors ? Object.values(e.errors).flat().join(', ') : (e.message || 'Registration failed')
  } finally {
    loading.value = false
  }
}
</script>
