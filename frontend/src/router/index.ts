import { createRouter, createWebHashHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/start',
    },
    {
      path: '/start',
      name: 'start',
      component: () => import('@/views/StartView.vue'),
    },
    {
      path: '/compare',
      name: 'compare',
      component: () => import('@/views/CompareView.vue'),
    },
    {
      path: '/syntax',
      name: 'syntax',
      component: () => import('@/views/SyntaxView.vue'),
    },
    {
      path: '/guide',
      name: 'guide',
      component: () => import('@/views/GuideView.vue'),
    },
    {
      path: '/lab',
      name: 'lab',
      component: () => import('@/views/LabView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
