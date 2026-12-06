// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { runDemoCreate, runDemoDelete, runDemoList, runDemoUpdate } from '@/api/demoApi'
import { filePairs, findLineNumber, findProjectFile, pipelineStages } from '@/data/projectFiles'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import { buildExecutionTrace } from '@/utils/executionTrace'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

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

  it('includes 58 syntax topics covering Vue 响应与组件 and design rationales', () => {
    expect(syntaxTopics).toHaveLength(58)
    expect(syntaxTopics.some(t => t.group === 'Vue 响应与组件')).toBe(true)
    expect(syntaxTopics[0].why).toBeTruthy()
  })
})
