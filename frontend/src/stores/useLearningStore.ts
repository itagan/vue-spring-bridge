import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { LearningDirection, LearningStageFilter, ThemeMode } from '@/types/learning'

const STORAGE_KEY = 'vue-spring-bridge:learning:v2'

interface PersistedState {
  direction: LearningDirection
  stageFilter: LearningStageFilter
  theme: ThemeMode
  completedIds: string[]
  quizPassedIds: string[]
}

function loadState(): PersistedState {
  const fallback: PersistedState = {
    direction: 'vue-to-java',
    stageFilter: 'all',
    theme: 'light',
    completedIds: [],
    quizPassedIds: [],
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    const validStages: LearningStageFilter[] = ['all', 'L1', 'L2', 'L3']
    return {
      direction: parsed.direction === 'java-to-vue' ? 'java-to-vue' : 'vue-to-java',
      stageFilter: validStages.includes(parsed.stageFilter as LearningStageFilter)
        ? (parsed.stageFilter as LearningStageFilter)
        : 'all',
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      quizPassedIds: Array.isArray(parsed.quizPassedIds) ? parsed.quizPassedIds : [],
    }
  } catch {
    return fallback
  }
}

export const useLearningStore = defineStore('learning', () => {
  const initial = loadState()
  const direction = ref<LearningDirection>(initial.direction)
  const stageFilter = ref<LearningStageFilter>(initial.stageFilter)
  const theme = ref<ThemeMode>(initial.theme)
  const completedIds = ref<string[]>(initial.completedIds)
  const quizPassedIds = ref<string[]>(initial.quizPassedIds)

  const isVueFirst = computed(() => direction.value === 'vue-to-java')
  const totalCompletedCount = computed(() => new Set([...completedIds.value, ...quizPassedIds.value]).size)

  function applyTheme(next: ThemeMode) {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', next)
    }
  }

  function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  function setDirection(next: LearningDirection) {
    direction.value = next
  }

  function setStageFilter(next: LearningStageFilter) {
    stageFilter.value = next
  }

  function toggleCompleted(id: string) {
    if (completedIds.value.includes(id)) {
      completedIds.value = completedIds.value.filter(item => item !== id)
    } else {
      completedIds.value = [...completedIds.value, id]
    }
  }

  function markQuizPassed(id: string) {
    if (!quizPassedIds.value.includes(id)) {
      quizPassedIds.value = [...quizPassedIds.value, id]
    }
    if (!completedIds.value.includes(id)) {
      completedIds.value = [...completedIds.value, id]
    }
  }

  function isCompleted(id: string): boolean {
    return completedIds.value.includes(id)
  }

  function resetProgress() {
    completedIds.value = []
    quizPassedIds.value = []
  }

  applyTheme(theme.value)

  watch([direction, stageFilter, theme, completedIds, quizPassedIds], () => {
    applyTheme(theme.value)
    try {
      const payload: PersistedState = {
        direction: direction.value,
        stageFilter: stageFilter.value,
        theme: theme.value,
        completedIds: completedIds.value,
        quizPassedIds: quizPassedIds.value,
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota errors
    }
  }, { deep: true })

  return {
    direction,
    stageFilter,
    theme,
    completedIds,
    quizPassedIds,
    isVueFirst,
    totalCompletedCount,
    toggleTheme,
    setDirection,
    setStageFilter,
    toggleCompleted,
    markQuizPassed,
    isCompleted,
    resetProgress,
  }
})
