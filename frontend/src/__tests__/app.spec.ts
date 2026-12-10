// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { runDemoCreate, runDemoDelete, runDemoList, runDemoUpdate } from '@/api/demoApi'
import { filePairs, findLineNumber, findProjectFile, pipelineStages } from '@/data/projectFiles'
import { LEGACY_TOPIC_ID_MAP, syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import { buildExecutionTrace, resolvePipelineFlow } from '@/utils/executionTrace'
import { cheatRows } from '@/data/cheatsheetData'
import { findLessonById, flattenLessons } from '@/data/curriculum'
import { engineeringTopics } from '@/data/engineeringTopics'
import { stackComparisons } from '@/data/stackComparisons'
import { beToFeQuestions, feToBeQuestions } from '@/data/startContent'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import EngineeringTreeCompare from '@/components/EngineeringTreeCompare.vue'
import QuizCard from '@/components/QuizCard.vue'

describe('demoApi contract', () => {
  it('lists initial tasks with ApiResponse envelope', async () => {
    const res = await runDemoList()
    expect(res.status).toBe(200)
    expect(res.ok).toBe(true)
    const body = res.responseBody as { success: boolean; data: unknown[] }
    expect(body.success).toBe(true)
    expect(body.data.length).toBeGreaterThanOrEqual(3)
  })

  it('rejects blank title with 400 validation error', async () => {
    const res = await runDemoCreate({ title: '   ', priority: 'HIGH' })
    expect(res.status).toBe(400)
    expect(res.ok).toBe(false)
    const body = res.responseBody as { success: boolean; error: { code: string } }
    expect(body.success).toBe(false)
    expect(body.error.code).toBe('VALIDATION_ERROR')
  })

  it('creates, updates, and deletes a task, returning 404 on second delete', async () => {
    const created = await runDemoCreate({ title: '  Vitest 任务  ', priority: 'HIGH' })
    expect(created.status).toBe(201)
    const id = (created.responseBody as { data: { id: number; title: string } }).data.id
    expect((created.responseBody as { data: { title: string } }).data.title).toBe('Vitest 任务')

    const updated = await runDemoUpdate(id, { done: true, version: 0 })
    expect(updated.status).toBe(200)
    expect((updated.responseBody as { data: { done: boolean; version: number } }).data.done).toBe(true)
    expect((updated.responseBody as { data: { version: number } }).data.version).toBe(1)

    const conflict = await runDemoUpdate(id, { done: false, version: 0 })
    expect(conflict.status).toBe(409)

    const del1 = await runDemoDelete(id)
    expect(del1.status).toBe(204)

    const del2 = await runDemoDelete(id)
    expect(del2.status).toBe(404)
  })
})

describe('useLearningStore & components', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
  })

  it('tracks theme, direction, stageFilter, and quiz completion', () => {
    const store = useLearningStore()
    expect(store.isVueFirst).toBe(true)
    expect(store.stageFilter).toBe('all')
    store.setDirection('java-to-vue')
    expect(store.isVueFirst).toBe(false)

    store.setStageFilter('L2')
    expect(store.stageFilter).toBe('L2')

    store.toggleTheme()
    expect(store.theme).toBe('dark')

    store.markQuizPassed('runtime')
    expect(store.isCompleted('runtime')).toBe(true)
    expect(store.totalCompletedCount).toBe(1)

    store.resetProgress()
    expect(store.totalCompletedCount).toBe(0)
  })

  it('renders highlighted CodeBlock with active line', () => {
    const wrapper = mount(CodeBlock, {
      props: {
        source: 'const x = 1\nconst y = 2',
        language: 'typescript',
        activeLine: 2,
      },
    })
    const lines = wrapper.findAll('.code-line')
    expect(lines).toHaveLength(2)
    expect(lines[1].classes()).toContain('is-active')
  })

  it('orders DualCodeCompare columns based on learning direction', async () => {
    const store = useLearningStore()
    const wrapper = mount(DualCodeCompare, {
      slots: {
        vue: '<span class="v-slot">VUE</span>',
        spring: '<span class="s-slot">SPRING</span>',
      },
    })
    expect(wrapper.text()).toBe('VUESPRING')
    store.setDirection('java-to-vue')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('SPRINGVUE')
  })
})

describe('buildExecutionTrace & useTaskStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('builds SQL and trace steps for 400 validation failure and 409 conflict', () => {
    const trace400 = buildExecutionTrace({
      method: 'POST',
      url: '/api/tasks',
      status: 400,
      ok: false,
      mode: 'live',
      requestId: 'abc',
      durationMs: 2,
      requestBody: { title: '' },
      responseBody: null,
    })
    expect(trace400.sql).toContain('未触发数据库查询')

    const trace409 = buildExecutionTrace({
      method: 'PATCH',
      url: '/api/tasks/1',
      status: 409,
      ok: false,
      mode: 'live',
      requestId: 'def',
      durationMs: 4,
      requestBody: { done: true },
      responseBody: null,
    })
    expect(trace409.sql).toContain('version = version + 1')

    const flow400 = resolvePipelineFlow({
      method: 'POST',
      url: '/api/tasks',
      status: 400,
      ok: false,
      mode: 'demo',
      requestId: 'r1',
      durationMs: 1,
      requestBody: {},
      responseBody: null,
    })
    expect(flow400.interceptedStageId).toBe('stage-controller')
    expect(flow400.states['stage-controller']).toBe('intercepted')
    expect(flow400.states['stage-jpa']).toBe('skipped')

    const flow409 = resolvePipelineFlow({
      method: 'PATCH',
      url: '/api/tasks/1',
      status: 409,
      ok: false,
      mode: 'demo',
      requestId: 'r2',
      durationMs: 2,
      requestBody: {},
      responseBody: null,
    })
    expect(flow409.interceptedStageId).toBe('stage-service')
    expect(flow409.states['stage-service']).toBe('intercepted')
    expect(flow409.states['stage-jpa']).toBe('rollback')
  })

  it('manages demo tasks, filters, and request history in useTaskStore', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(true)
    await taskStore.fetchTasks()
    expect(taskStore.tasks.length).toBeGreaterThanOrEqual(3)
    expect(taskStore.history.length).toBe(1)

    await taskStore.createTask({ title: 'Store 测试任务', priority: 'HIGH' })
    expect(taskStore.lastExchange?.status).toBe(201)
    expect(taskStore.history.length).toBe(2)

    taskStore.filter = 'done'
    expect(taskStore.filteredTasks.every(t => t.done)).toBe(true)

    taskStore.filter = 'all'
    taskStore.keyword = 'JPA'
    await taskStore.fetchTasks()
    expect(taskStore.lastExchange?.url).toContain('keyword=jpa')
    expect(taskStore.tasks.every(t => t.title.toLowerCase().includes('jpa'))).toBe(true)

    taskStore.keyword = ''
    taskStore.pagedMode = true
    taskStore.page = 0
    taskStore.size = 2
    await taskStore.fetchTasks()
    expect(taskStore.lastExchange?.url).toContain('/api/tasks/page')
    expect(taskStore.tasks.length).toBe(2)
    expect(taskStore.totalPages).toBeGreaterThanOrEqual(2)
    expect(buildExecutionTrace(taskStore.lastExchange!).sql).toContain('LIMIT ? OFFSET ?')

    taskStore.pagedMode = false
    taskStore.priorityFilter = 'HIGH'
    await taskStore.fetchTasks()
    expect(taskStore.lastExchange?.url).toContain('priority=HIGH')
    expect(taskStore.tasks.every(t => t.priority === 'HIGH')).toBe(true)

    await taskStore.fetchStats()
    expect(taskStore.lastExchange?.url).toBe('/api/tasks/stats')
    expect(taskStore.stats?.total).toBeGreaterThanOrEqual(4)
    expect(buildExecutionTrace(taskStore.lastExchange!).sql).toContain('GROUP BY priority')
  })
})

describe('projectFiles dynamic markers & syntaxTopics coverage', () => {
  it('resolves non-zero line numbers for every filePair and pipelineStage marker', () => {
    for (const pair of filePairs) {
      const vueFile = findProjectFile(pair.vueFileId)
      const springFile = findProjectFile(pair.springFileId)
      if (pair.vueFocusMarker) {
        expect(findLineNumber(vueFile.source, pair.vueFocusMarker)).toBeGreaterThan(0)
      }
      if (pair.springFocusMarker) {
        expect(findLineNumber(springFile.source, pair.springFocusMarker)).toBeGreaterThan(0)
      }
    }
    for (const stage of pipelineStages) {
      const file = findProjectFile(stage.fileId)
      expect(findLineNumber(file.source, stage.focusMarker)).toBeGreaterThan(0)
    }
  })

  it('uses stable semantic IDs across 92 syntax topics and migrates legacy topic-N progress', () => {
    expect(syntaxTopics).toHaveLength(92)
    const ids = new Set(syntaxTopics.map(t => t.id))
    expect(ids.size).toBe(92)
    expect([...ids].every(id => id.startsWith('syn-'))).toBe(true)
    expect(LEGACY_TOPIC_ID_MAP['topic-0']).toBe('syn-var-scope')
    expect(syntaxTopics.some(t => t.group === 'Vue 响应与组件')).toBe(true)
    expect(syntaxTopics[0].why).toBeTruthy()

    window.localStorage.setItem(
      'vue-spring-bridge:learning:v2',
      JSON.stringify({
        direction: 'vue-to-java',
        stageFilter: 'all',
        theme: 'light',
        completedIds: ['topic-0', 'topic-3'],
        quizPassedIds: ['topic-3'],
      }),
    )
    setActivePinia(createPinia())
    const migratedStore = useLearningStore()
    expect(migratedStore.isCompleted('syn-var-scope')).toBe(true)
    expect(migratedStore.isCompleted('topic-0')).toBe(true)
    expect(migratedStore.quizPassedIds).toContain('syn-stream-filter-map')
  })

  it('validates every block reference across both tailored curriculum tracks and cheatsheet', () => {
    const syntaxTitles = new Set(syntaxTopics.map(t => t.title))
    const pillarIds = new Set(stackComparisons.map(p => p.id))
    const pairIds = new Set(filePairs.map(p => p.id))
    const engIds = new Set(engineeringTopics.map(e => e.id))
    const magicIds = new Set([...feToBeQuestions, ...beToFeQuestions].map(m => m.id))

    for (const dir of ['vue-to-java', 'java-to-vue'] as const) {
      const lessons = flattenLessons(dir)
      expect(lessons.length).toBeGreaterThanOrEqual(12)
      for (const { lesson } of lessons) {
        expect(lesson.bridge.known).toBeTruthy()
        expect(lesson.bridge.target).toBeTruthy()
        expect(lesson.blocks.length).toBeGreaterThan(0)
        for (const blk of lesson.blocks) {
          if (blk.type === 'syntax') expect(syntaxTitles.has(blk.title)).toBe(true)
          if (blk.type === 'pillar') expect(pillarIds.has(blk.id)).toBe(true)
          if (blk.type === 'pair') expect(pairIds.has(blk.id)).toBe(true)
          if (blk.type === 'eng') expect(engIds.has(blk.id)).toBe(true)
          if (blk.type === 'magic') expect(magicIds.has(blk.id)).toBe(true)
        }
      }
    }

    const syntaxIds = new Set(syntaxTopics.map(t => t.id))
    for (const row of cheatRows) {
      expect(row.topicId).toBeTruthy()
      if (row.topicId) {
        expect(syntaxIds.has(row.topicId)).toBe(true)
      }
      if (row.topic) {
        expect(syntaxTitles.has(row.topic)).toBe(true)
      }
    }

    const nav = findLessonById('vue-to-java', 'fe-1-1')
    expect(nav.prev).toBeNull()
    expect(nav.next?.id).toBe('fe-1-2')
  })

  it('tracks curriculum resume progress and supports interactive tree matching & quiz retry', async () => {
    window.localStorage.clear()
    setActivePinia(createPinia())
    const store = useLearningStore()
    expect(store.trackProgress.done).toBe(0)
    store.setLastLesson('fe-1-2', 'vue-to-java')
    expect(store.trackProgress.resumeLesson.id).toBe('fe-1-2')
    store.markCompleted('fe-1-2')
    expect(store.trackProgress.done).toBe(1)

    const treeWrapper = mount(EngineeringTreeCompare)
    expect(treeWrapper.findAll('.tree-node-btn.is-matched').length).toBeGreaterThanOrEqual(2)

    const quizWrapper = mount(QuizCard, {
      props: {
        topicId: 'test-q',
        quiz: {
          id: 'q1',
          prompt: '测试问题',
          options: ['错项', '对项'],
          correctIndex: 1,
          explanation: '解析说明',
        },
      },
    })
    const opts = quizWrapper.findAll('.quiz-option')
    await opts[0].trigger('click')
    expect(opts[0].classes()).toContain('is-wrong')
    expect(store.isCompleted('test-q')).toBe(false)
    expect(store.wrongQuizIds).toContain('test-q')

    await opts[1].trigger('click')
    expect(opts[1].classes()).toContain('is-correct')
    expect(store.isCompleted('test-q')).toBe(true)
    // Answered right after a wrong click in the same session -> stays in wrongQuizIds for review
    expect(store.wrongQuizIds).toContain('test-q')

    // Clean first-try pass on next review removes it from wrongQuizIds
    store.markQuizPassed('test-q', true)
    expect(store.wrongQuizIds).not.toContain('test-q')
  })
})
