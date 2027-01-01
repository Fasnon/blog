import { createRouter, createWebHistory } from 'vue-router'

// Import your pages
import LandingPage from '@/pages/LandingPage.vue'
import AboutPage from '@/pages/AboutPage.vue'
import WriteupPage from '@/pages/WriteupPage.vue'

const routes = [
  { path: '/', name: 'Landing', component: LandingPage },
  { path: '/about', name: 'About', component: AboutPage },
  { path: '/writeups/:slug', name: 'Writeup', component: () => import('@/pages/WriteupPage.vue') },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
