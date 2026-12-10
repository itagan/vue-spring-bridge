import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { flattenLessons } from '@/data/curriculum'
import { resolveTopicId } from '@/data/legacyTopicIds'
import type { LearningDirection, LearningStageFilter, ThemeMode } from '@/types/learning'

const STORAGE_KEY = 'vue-spring-bridge:learning:v2'

interface PersistedState {
  direction: LearningDirection
  stageFilter: LearningStageFilter
  theme: ThemeMode
  completedIds: string[]
  quizPassedIds: string[]
  wrongQuizIds?: string[]
  bookmarkedIds?: string[]
  lastLessonByDir?: Partial<Record<LearningDirection, string>>
}

function migrateIdList(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const unique = new Set<string>()
  for (const item of input) {
    if (typeof item === 'string' && item) {
      unique.add(resolveTopicId(item))
    }
  }
  return [...unique]
}

function loadState(): PersistedState {
  const fallback: PersistedState = {
    direction: 'vue-to-java',
    stageFilter: 'all',
    theme: 'light',
    completedIds: [],
    quizPassedIds: [],
    wrongQuizIds: [],
    bookmarkedIds: [],
    lastLessonByDir: {},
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
      completedIds: migrateIdList(parsed.completedIds),
      quizPassedIds: migrateIdList(parsed.quizPassedIds),
      wrongQuizIds: migrateIdList(parsed.wrongQuizIds),
      bookmarkedIds: migrateIdList(parsed.bookmarkedIds),
      lastLessonByDir:
        parsed.lastLessonByDir && typeof parsed.lastLessonByDir === 'object'
          ? parsed.lastLessonByDir
          : {},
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
  const wrongQuizIds = ref<string[]>(initial.wrongQuizIds ?? [])
  const bookmarkedIds = ref<string[]>(initial.bookmarkedIds ?? [])
  const lastLessonByDir = ref<Partial<Record<LearningDirection, string>>>(
    initial.lastLessonByDir ?? {},
  )

  const isVueFirst = computed(() => direction.value === 'vue-to-java')
  const totalCompletedCount = computed(() => new Set([...completedIds.value, ...quizPassedIds.value]).size)

  const trackProgress = computed(() => {
    const lessons = flattenLessons(direction.value).map(item => item.lesson)
    const done = lessons.filter(l => completedIds.value.includes(l.id)).length
    const total = lessons.length
    const percent = total > 0 ? Math.round((done / total) * 100) : 0
    const savedId = lastLessonByDir.value[direction.value]
    const savedLesson = savedId ? lessons.find(l => l.id === savedId) : undefined
    const firstUnfinished = lessons.find(l => !completedIds.value.includes(l.id))
    const resumeLesson =
      savedLesson && !completedIds.value.includes(savedLesson.id)
        ? savedLesson
        : (firstUnfinished ?? lessons[0])
    return {
      done,
      total,
      percent,
      resumeLesson,
      hasStarted: done > 0 || Boolean(savedLesson),
    }
  })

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

  function toggleCompleted(rawId: string) {
    const id = resolveTopicId(rawId)
    if (completedIds.value.includes(id)) {
      completedIds.value = completedIds.value.filter(item => item !== id)
    } else {
      completedIds.value = [...completedIds.value, id]
    }
  }

  function markCompleted(rawId: string) {
    const id = resolveTopicId(rawId)
    if (!completedIds.value.includes(id)) {
      completedIds.value = [...completedIds.value, id]
    }
  }

  function setLastLesson(lessonId: string, dir: LearningDirection = direction.value) {
    lastLessonByDir.value = {
      ...lastLessonByDir.value,
      [dir]: lessonId,
    }
  }

  function markQuizWrong(rawId: string) {
    const id = resolveTopicId(rawId)
    if (!wrongQuizIds.value.includes(id)) {
      wrongQuizIds.value = [...wrongQuizIds.value, id]
    }
  }

  function removeWrongQuiz(rawId: string) {
    const id = resolveTopicId(rawId)
    if (wrongQuizIds.value.includes(id)) {
      wrongQuizIds.value = wrongQuizIds.value.filter(item => item !== id)
    }
  }

  function markQuizPassed(rawId: string, cleanFirstTry = false) {
    const id = resolveTopicId(rawId)
    if (!quizPassedIds.value.includes(id)) {
      quizPassedIds.value = [...quizPassedIds.value, id]
    }
    if (!completedIds.value.includes(id)) {
      completedIds.value = [...completedIds.value, id]
    }
    if (cleanFirstTry && wrongQuizIds.value.includes(id)) {
      wrongQuizIds.value = wrongQuizIds.value.filter(item => item !== id)
    }
  }

  function isCompleted(rawId: string): boolean {
    return completedIds.value.includes(resolveTopicId(rawId))
  }

  function toggleBookmark(rawId: string) {
    const id = resolveTopicId(rawId)
    if (bookmarkedIds.value.includes(id)) {
      bookmarkedIds.value = bookmarkedIds.value.filter(item => item !== id)
    } else {
      bookmarkedIds.value = [...bookmarkedIds.value, id]
    }
  }

  function isBookmarked(rawId: string): boolean {
    return bookmarkedIds.value.includes(resolveTopicId(rawId))
  }

  function exportProgressJson(): string {
    const payload: PersistedState = {
      direction: direction.value,
      stageFilter: stageFilter.value,
      theme: theme.value,
      completedIds: completedIds.value,
      quizPassedIds: quizPassedIds.value,
      wrongQuizIds: wrongQuizIds.value,
      bookmarkedIds: bookmarkedIds.value,
      lastLessonByDir: lastLessonByDir.value,
    }
    return JSON.stringify(payload, null, 2)
  }

  function importProgressJson(raw: string): boolean {
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      if (!parsed || typeof parsed !== 'object') return false
      if (parsed.direction === 'vue-to-java' || parsed.direction === 'java-to-vue') {
        direction.value = parsed.direction
      }
      if (parsed.completedIds) completedIds.value = migrateIdList(parsed.completedIds)
      if (parsed.quizPassedIds) quizPassedIds.value = migrateIdList(parsed.quizPassedIds)
      if (parsed.wrongQuizIds) wrongQuizIds.value = migrateIdList(parsed.wrongQuizIds)
      if (parsed.bookmarkedIds) bookmarkedIds.value = migrateIdList(parsed.bookmarkedIds)
      if (parsed.lastLessonByDir && typeof parsed.lastLessonByDir === 'object') {
        lastLessonByDir.value = parsed.lastLessonByDir
      }
      return true
    } catch {
      return false
    }
  }

  function resetProgress() {
    completedIds.value = []
    quizPassedIds.value = []
    wrongQuizIds.value = []
    bookmarkedIds.value = []
    lastLessonByDir.value = {}
  }

  applyTheme(theme.value)

  watch(
    [direction, stageFilter, theme, completedIds, quizPassedIds, wrongQuizIds, bookmarkedIds, lastLessonByDir],
    () => {
      applyTheme(theme.value)
      try {
        const payload: PersistedState = {
          direction: direction.value,
          stageFilter: stageFilter.value,
          theme: theme.value,
          completedIds: completedIds.value,
          quizPassedIds: quizPassedIds.value,
          wrongQuizIds: wrongQuizIds.value,
          bookmarkedIds: bookmarkedIds.value,
          lastLessonByDir: lastLessonByDir.value,
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      } catch {
        // Ignore storage quota errors
      }
    },
    { deep: true },
  )

  return {
    direction,
    stageFilter,
    theme,
    completedIds,
    quizPassedIds,
    wrongQuizIds,
    bookmarkedIds,
    lastLessonByDir,
    isVueFirst,
    totalCompletedCount,
    trackProgress,
    toggleTheme,
    setDirection,
    setStageFilter,
    toggleCompleted,
    markCompleted,
    setLastLesson,
    markQuizWrong,
    removeWrongQuiz,
    markQuizPassed,
    isCompleted,
    toggleBookmark,
    isBookmarked,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  }
})
