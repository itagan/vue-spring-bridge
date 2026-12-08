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
      path: '/learn/:lessonId?',
      name: 'learn',
      component: () => import('@/views/LearnView.vue'),
    },
    {
      path: '/cheatsheet',
      name: 'cheatsheet',
      component: () => import('@/views/CheatsheetView.vue'),
    },
    {
      path: '/contract',
      name: 'contract',
      component: () => import('@/views/ContractGenView.vue'),
    },
    {
      path: '/engineering',
      name: 'engineering',
      component: () => import('@/views/EngineeringView.vue'),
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
    {
      path: '/playground',
      name: 'playground',
      component: () => import('@/views/PlaygroundView.vue'),
    },
    {
      path: '/quiz',
      name: 'quiz',
      component: () => import('@/views/QuizView.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})
