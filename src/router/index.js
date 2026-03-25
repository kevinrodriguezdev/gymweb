import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Dashboard', icon: 'dashboard' },
  },
  {
    path: '/routines',
    name: 'Routines',
    component: () => import('../views/RoutinesView.vue'),
    meta: { title: 'Rutinas', icon: 'routines' },
  },
  {
    path: '/workout',
    name: 'Workout',
    component: () => import('../views/WorkoutView.vue'),
    meta: { title: 'Entrenar', icon: 'workout' },
  },
  {
    path: '/progress',
    name: 'Progress',
    component: () => import('../views/ProgressView.vue'),
    meta: { title: 'Progreso', icon: 'progress' },
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('../views/HistoryView.vue'),
    meta: { title: 'Historial', icon: 'history' },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { title: 'Perfil', icon: 'person' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
