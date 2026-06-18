import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../components/QimenPaiPan.vue')
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../components/SettingsPage.vue')
    },
    {
      path: '/ai-analysis',
      name: 'aiAnalysis',
      component: () => import('../components/AiAnalysisPage.vue')
    }
  ]
})

export default router