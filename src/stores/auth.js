import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../lib/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('kinetic-token') || null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password })
    token.value = res.token
    localStorage.setItem('kinetic-token', res.token)
    user.value = res.user
  }

  async function register(name, email, password, password_confirmation) {
    const res = await api.post('/auth/register', { name, email, password, password_confirmation })
    token.value = res.token
    localStorage.setItem('kinetic-token', res.token)
    user.value = res.user
  }

  async function fetchUser() {
    try {
      const res = await api.get('/auth/user')
      user.value = res
    } catch {
      logout()
    }
  }

  function logout() {
    api.post('/auth/logout').catch(() => {})
    token.value = null
    user.value = null
    localStorage.removeItem('kinetic-token')
  }

  async function init() {
    if (token.value) {
      await fetchUser()
    }
  }

  return { user, token, isAuthenticated, login, register, logout, fetchUser, init }
})
