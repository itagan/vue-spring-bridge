// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { runDemoCreate, runDemoDelete, runDemoList, runDemoUpdate } from '@/api/demoApi'
import { useLearningStore } from '@/stores/useLearningStore'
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

    const updated = await runDemoUpdate(id, { done: true })
    expect(updated.status).toBe(200)
    expect((updated.responseBody as { data: { done: boolean } }).data.done).toBe(true)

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
