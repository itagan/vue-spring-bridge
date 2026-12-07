// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { flushPromises, mount } from '@vue/test-utils'
import { useLearningStore } from '@/stores/useLearningStore'
import CheatsheetView from '@/views/CheatsheetView.vue'
import EngineeringView from '@/views/EngineeringView.vue'
import LearnView from '@/views/LearnView.vue'
import QuizView from '@/views/QuizView.vue'
import SyntaxView from '@/views/SyntaxView.vue'

function makeTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/learn/:lessonId?', name: 'learn', component: LearnView },
      { path: '/cheatsheet', name: 'cheatsheet', component: CheatsheetView },
      { path: '/engineering', name: 'engineering', component: EngineeringView },
      { path: '/syntax', name: 'syntax', component: SyntaxView },
      { path: '/compare', name: 'compare', component: { template: '<div>Compare</div>' } },
      { path: '/guide', name: 'guide', component: { template: '<div>Guide</div>' } },
      { path: '/lab', name: 'lab', component: { template: '<div>Lab</div>' } },
      { path: '/quiz', name: 'quiz', component: QuizView },
    ],
  })
}

describe('Page-level views (Learn / Cheatsheet / Engineering / Quiz / Syntax)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.scrollTo = () => {}
    setActivePinia(createPinia())
  })

  it('renders LearnView with direction-tailored focus notes and module checkpoint quizzes', async () => {
    const router = makeTestRouter()
    await router.push('/learn/fe-1-1')
    await router.isReady()

    const wrapper = mount(LearnView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('静态强类型变量')
    expect(wrapper.text()).toContain('前端 → 后端专属视角')

    // Navigate to last lesson of module 1 (fe-1-2 has quizzes in fe-m1, fe-1-3 is last lesson of fe-m1)
    await router.push('/learn/fe-1-3')
    await flushPromises()
    expect(wrapper.text()).toContain('本章收官通关检验')
  })

  it('syncs CheatsheetView search query from URL and renders dual-side copy button', async () => {
    const router = makeTestRouter()
    await router.push({ path: '/cheatsheet', query: { q: 'BigDecimal', row: 'c-decimal' } })
    await router.isReady()

    const wrapper = mount(CheatsheetView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('1 /')
    expect(wrapper.text()).toContain('BigDecimal')
    expect(wrapper.find('#c-decimal').classes()).toContain('is-highlighted-row')
    expect(wrapper.text()).toContain('复制双侧对照')
  })

  it('renders EngineeringView with slash-segmented tree paths and legacy migration guide', async () => {
    const router = makeTestRouter()
    await router.push('/engineering')
    await router.isReady()

    const wrapper = mount(EngineeringView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('目录约定与职责映射')
    expect(wrapper.text()).toContain('jakarta.persistence')
    expect(wrapper.text()).toContain('Vuex')
    expect(wrapper.findAll('wbr').length).toBeGreaterThan(5)
  })

  it('resolves legacy ?topic=topic-3 URL in SyntaxView to syn-stream-filter-map', async () => {
    const router = makeTestRouter()
    await router.push({ path: '/syntax', query: { topic: 'topic-3' } })
    await router.isReady()

    const wrapper = mount(SyntaxView, {
      global: { plugins: [router] },
    })
    expect(wrapper.find('h2').text()).toBe('筛选与映射')
  })

  it('filters wrong-quiz review queue in QuizView', async () => {
    const store = useLearningStore()
    store.markQuizWrong('runtime')

    const router = makeTestRouter()
    await router.push('/quiz')
    await router.isReady()

    const wrapper = mount(QuizView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('错题本 (1)')

    const wrongBtn = wrapper.findAll('button').find(b => b.text().includes('错题本'))!
    await wrongBtn.trigger('click')
    expect(wrapper.text()).toContain('第 1 / 1 题')
    expect(wrapper.text()).toContain('运行时与并发模型')
  })
})
