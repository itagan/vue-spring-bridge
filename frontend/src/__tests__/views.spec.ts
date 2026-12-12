// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { flushPromises, mount } from '@vue/test-utils'
import { externalResources, vue3MinorMilestones } from '@/data/externalResources'
import { playgroundExperiments } from '@/data/playgroundPresets'
import { findLineNumber, findProjectFile } from '@/data/projectFiles'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import type { HttpExchange } from '@/types/task'
import { taskApi } from '@/api/client'
import { runDemoAdminAudit, runDemoCreate, runDemoDelete, runDemoNPlusOne, runDemoStats } from '@/api/demoApi'
import { canRunInSandbox, runJsSnippet, stripBasicTypeScript, wrapJavaForPlayground } from '@/utils/codeRunner'
import { generateContractFromJson } from '@/utils/contractGenerator'
import { buildCurlCommand, buildExecutionTrace, resolvePipelineFlow } from '@/utils/executionTrace'
import App from '@/App.vue'
import LabConsole from '@/components/LabConsole.vue'
import LabTracePanel from '@/components/LabTracePanel.vue'
import CheatsheetView from '@/views/CheatsheetView.vue'
import ContractGenView from '@/views/ContractGenView.vue'
import EngineeringView from '@/views/EngineeringView.vue'
import GuideView from '@/views/GuideView.vue'
import LabView from '@/views/LabView.vue'
import LearnView from '@/views/LearnView.vue'
import PlaygroundView from '@/views/PlaygroundView.vue'
import QuizView from '@/views/QuizView.vue'
import StartView from '@/views/StartView.vue'
import SyntaxView from '@/views/SyntaxView.vue'

function makeTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/start', name: 'start', component: StartView },
      { path: '/learn/:lessonId?', name: 'learn', component: LearnView },
      { path: '/cheatsheet', name: 'cheatsheet', component: CheatsheetView },
      { path: '/contract', name: 'contract', component: ContractGenView },
      { path: '/engineering', name: 'engineering', component: EngineeringView },
      { path: '/syntax', name: 'syntax', component: SyntaxView },
      { path: '/compare', name: 'compare', component: { template: '<div>Compare</div>' } },
      { path: '/guide', name: 'guide', component: GuideView },
      { path: '/lab', name: 'lab', component: { template: '<div>Lab</div>' } },
      { path: '/playground', name: 'playground', component: PlaygroundView },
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

  it('renders EngineeringView with slash-segmented tree paths and mainstream annotation map', async () => {
    const router = makeTestRouter()
    await router.push('/engineering')
    await router.isReady()

    const wrapper = mount(EngineeringView, {
      global: { plugins: [router] },
    })
    expect(wrapper.text()).toContain('目录约定与职责映射')
    expect(wrapper.text()).toContain('@RestController')
    expect(wrapper.text()).toContain('defineProps')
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

  it('executes playground experiments, strips TS annotations, and wraps Java Main class', async () => {
    for (const exp of playgroundExperiments) {
      const res = await runJsSnippet(exp.jsCode, false)
      expect(res.ok).toBe(true)
      expect(res.logs.length).toBeGreaterThan(0)
    }

    const tsSource = 'type Item = { score: number }\nconst items: readonly Item[] = [{ score: 10 }, { score: 25 }]\nconst total: number = items.reduce((s, x) => s + x.score, 0)'
    const stripped = stripBasicTypeScript(tsSource)
    expect(stripped).not.toContain('readonly Item[]')
    const tsRes = await runJsSnippet(tsSource, true)
    expect(tsRes.ok).toBe(true)
    expect(tsRes.returnValue).toBe('35')

    const runnable = syntaxTopics.filter(t => canRunInSandbox(t.jsCode, t.group))
    expect(runnable.length).toBeGreaterThanOrEqual(45)
    const failures: string[] = []
    for (const topic of runnable) {
      if (topic.id === 'syn-throw-error') continue
      const cardRes = await runJsSnippet(topic.jsCode, false)
      if (!cardRes.ok) failures.push(`${topic.id}: ${cardRes.error}`)
    }
    expect(failures).toEqual([])

    const wrappedJava = wrapJavaForPlayground('System.out.println(tasks.size());')
    expect(wrappedJava).toContain('public class Main')
    expect(wrappedJava).toContain('public static void main')

    const router = makeTestRouter()
    await router.push('/playground')
    await router.isReady()
    const wrapper = mount(PlaygroundView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('假值陷阱')
    expect(wrapper.text()).toContain('Java 17 侧对照输出')
  })

  it('supports bookmarking items and exporting / importing full learning state JSON', () => {
    const store = useLearningStore()
    store.toggleBookmark('topic-0')
    expect(store.isBookmarked('syn-var-scope')).toBe(true)
    store.markCompleted('fe-1-1')
    store.markQuizWrong('runtime')

    const exported = store.exportProgressJson()
    store.resetProgress()
    expect(store.isBookmarked('syn-var-scope')).toBe(false)
    expect(store.isCompleted('fe-1-1')).toBe(false)

    expect(store.importProgressJson('invalid json')).toBe(false)
    expect(store.importProgressJson(exported)).toBe(true)
    expect(store.isBookmarked('syn-var-scope')).toBe(true)
    expect(store.isCompleted('fe-1-1')).toBe(true)
    expect(store.wrongQuizIds).toContain('runtime')
  })

  it('renders curated external resources (Ruanyifeng ES6, javascript.info, Vue 2/3 diff, Component Party)', async () => {
    expect(externalResources.every(r => r.url.startsWith('https://'))).toBe(true)
    expect(vue3MinorMilestones.length).toBeGreaterThanOrEqual(5)

    const router = makeTestRouter()
    await router.push({ path: '/guide', query: { tab: 'resources' } })
    await router.isReady()

    const wrapper = mount(GuideView, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('阮一峰《ECMAScript 6 入门教程》')
    expect(wrapper.text()).toContain('zh.javascript.info')
    expect(wrapper.text()).toContain('Component Party')
    expect(wrapper.text()).toContain('Vue 3.5')
  })

  it('infers TS Interface, Java 17 Record (@Valid / BigDecimal / Instant) and JPA @Entity from JSON', async () => {
    const orderJson = JSON.stringify({
      orderId: 1001,
      totalPrice: 88.5,
      paidAt: '2026-12-08T10:00:00Z',
      remark: null,
      items: [{ sku: 'A1', qty: 2 }],
    })
    const dtoRes = generateContractFromJson(orderJson, 'OrderDetail', 'record')
    expect(dtoRes.ok).toBe(true)
    expect(dtoRes.tsCode).toContain('export interface OrderDetail')
    expect(dtoRes.tsCode).toContain('items: Item[]')
    expect(dtoRes.tsCode.match(/export interface Item\b/g)?.length).toBe(1)
    expect(dtoRes.javaCode).toContain('public record OrderDetail')
    expect(dtoRes.javaCode.match(/public record Item\b/g)?.length).toBe(1)
    expect(dtoRes.javaCode).toContain('BigDecimal totalPrice')
    expect(dtoRes.javaCode).toContain('Instant paidAt')
    expect(dtoRes.apiTsCode).toContain("fetch('/api/orders'")
    expect(dtoRes.apiJavaCode).toContain('@RestController')
    expect(dtoRes.apiJavaCode).toContain('@PostMapping')

    const patchRes = generateContractFromJson('{"done": false, "version": 1}', 'UpdateTaskRequest', 'record')
    expect(patchRes.tsCode).toContain('done?: boolean')
    expect(patchRes.javaCode).toContain('Boolean done')
    expect(patchRes.javaCode).toContain('Long version')
    expect(patchRes.apiJavaCode).toContain('@PatchMapping("/{id}")')

    const entityRes = generateContractFromJson('{"id": 1, "title": "任务", "version": 0}', 'TaskDto', 'entity')
    expect(entityRes.javaCode).toContain('@Entity')
    expect(entityRes.javaCode).toContain('@Version')
    expect(entityRes.javaCode).toContain('protected TaskEntity()')

    const mergedAndDisambiguatedJson = JSON.stringify({
      items: [
        { sku: 'A1', qty: 2 },
        { sku: 'A2', qty: 1, giftNote: '附赠贴纸' },
      ],
      billing: {
        address: { city: 'Shanghai', zip: '200000' },
      },
      shipping: {
        address: { city: 'Beijing', recipient: 'Agan', express: true },
      },
    })
    const complexRes = generateContractFromJson(mergedAndDisambiguatedJson, 'Checkout', 'record')
    expect(complexRes.ok).toBe(true)
    expect(complexRes.tsCode).toContain('giftNote?: string')
    expect(complexRes.tsCode).toContain('export interface Address')
    expect(complexRes.tsCode).toContain('export interface ShippingAddress')
    expect(complexRes.zodCode).toContain("import { z } from 'zod'")
    expect(complexRes.zodCode).toContain('export const CheckoutSchema = z.object(')
    expect(complexRes.zodCode).toContain('giftNote: z.string().optional()')

    const badRes = generateContractFromJson('{broken', 'Broken')
    expect(badRes.ok).toBe(false)

    const router = makeTestRouter()
    await router.push('/contract')
    await router.isReady()
    const wrapper = mount(ContractGenView, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('JSON → TS Interface')
    expect(wrapper.text()).toContain('Zod 运行时校验')
    expect(wrapper.text()).toContain('智能跨端类型诊断')
  })

  it('traces 401/403 Bearer auth interception at Servlet Filter layer and 200 ADMIN pass-through', async () => {
    const ex401 = await runDemoAdminAudit('none')
    expect(ex401.status).toBe(401)
    const flow401 = resolvePipelineFlow(ex401)
    expect(flow401.interceptedStageId).toBe('stage-filter')
    expect(flow401.states['stage-controller']).toBe('skipped')
    expect(buildExecutionTrace(ex401).beSteps.join(' ')).toContain('401 UNAUTHORIZED')

    const ex403 = await runDemoAdminAudit('user')
    expect(ex403.status).toBe(403)
    const flow403 = resolvePipelineFlow(ex403)
    expect(flow403.interceptedStageId).toBe('stage-filter')
    expect(buildExecutionTrace(ex403).beSteps.join(' ')).toContain('403 FORBIDDEN')

    const ex200 = await runDemoAdminAudit('admin')
    expect(ex200.status).toBe(200)
    const flow200 = resolvePipelineFlow(ex200)
    expect(flow200.interceptedStageId).toBeUndefined()
    expect(flow200.states['stage-jpa']).toBe('passed')
    expect(buildExecutionTrace(ex200).beSteps.join(' ')).toContain('DemoAuthFilter')

    const curlAdmin = buildCurlCommand(ex200)
    expect(curlAdmin).toContain('curl -i -X GET "http://localhost:8080/api/tasks/admin/audit"')
    expect(curlAdmin).toContain('-H "Authorization: Bearer demo-admin-token"')

    const authFilterFile = findProjectFile('be-auth-filter')
    expect(authFilterFile.path).toContain('DemoAuthFilter.java')
    expect(findLineNumber(authFilterFile.source, 'SC_UNAUTHORIZED')).toBeGreaterThan(0)
    expect(findLineNumber(authFilterFile.source, 'SC_FORBIDDEN')).toBeGreaterThan(0)
  })

  it('renders bookmarks and wrong-quiz quick review card on StartView', async () => {
    const store = useLearningStore()
    store.toggleBookmark('fe-1-1')
    store.toggleBookmark('syn-optional-orelse')
    store.markQuizWrong('runtime')

    const router = makeTestRouter()
    await router.push('/start')
    await router.isReady()
    const wrapper = mount(StartView, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('我的收藏与错题速览')
    expect(wrapper.text()).toContain('去复习错题本 (1 题)')
    expect(wrapper.text()).toContain('optional-orelse')
  })

  it('simulates @Cacheable HIT/MISS and @CacheEvict on write in demoApi stats', async () => {
    const created = await runDemoCreate({ title: '缓存测试任务', priority: 'LOW' })
    const createdId = (created.responseBody as { data: { id: number } }).data.id

    const miss1 = await runDemoStats()
    expect(miss1.cacheStatus).toBe('MISS')
    expect(buildExecutionTrace(miss1).sql).toContain('GROUP BY priority')

    const hit = await runDemoStats()
    expect(hit.cacheStatus).toBe('HIT')
    expect(buildExecutionTrace(hit).sql).toContain('X-Cache: HIT')

    await runDemoDelete(createdId)
    const miss2 = await runDemoStats()
    expect(miss2.cacheStatus).toBe('MISS')
  })

  it('compares JPA N+1 lazy loading vs LEFT JOIN FETCH SQL counts in demoApi and trace', async () => {
    const naive = await runDemoNPlusOne('naive')
    expect(naive.status).toBe(200)
    expect(naive.sqlCount).toBe(4)
    const naiveTrace = buildExecutionTrace(naive)
    expect(naiveTrace.beSteps.join(' ')).toContain('推算')
    expect(naiveTrace.beSteps.join(' ')).not.toContain('Hibernate Statistics')
    expect(naiveTrace.sql).toContain('task_subtasks WHERE task_id')

    const fetchJoin = await runDemoNPlusOne('fetch-join')
    expect(fetchJoin.status).toBe(200)
    expect(fetchJoin.sqlCount).toBe(1)
    expect(buildExecutionTrace(fetchJoin).sql).toContain('LEFT JOIN task_subtasks')

    const liveNaive: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/n-plus-one?mode=naive',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'live-1',
      durationMs: 12,
      sqlCount: 4,
      requestBody: null,
      responseBody: { success: true, data: { mode: 'naive', taskCount: 3, sqlCount: 4, summary: '', tasks: [] }, error: null, timestamp: '' },
    }
    const liveTrace = buildExecutionTrace(liveNaive)
    expect(liveTrace.beSteps.join(' ')).toContain('SqlStatementCounter')
    expect(liveTrace.beSteps.join(' ')).toContain('实测 SQL 次数 = 4')
    expect(liveTrace.beSteps.join(' ')).not.toContain('Hibernate Statistics')

    const emptyNaive: HttpExchange = {
      ...liveNaive,
      requestId: 'live-empty',
      sqlCount: 1,
      responseBody: { success: true, data: { mode: 'naive', taskCount: 0, sqlCount: 1, summary: '', tasks: [] }, error: null, timestamp: '' },
    }
    const emptyTrace = buildExecutionTrace(emptyNaive)
    expect(emptyTrace.beSteps.join(' ')).toContain('1 次主查询')
    expect(emptyTrace.beSteps.join(' ')).toContain('0 次子查询')
    expect(emptyTrace.sql).toContain('1 次主查询 + 0 次子查询')
    expect(emptyTrace.sql).not.toContain('task_subtasks WHERE task_id')

    const taskStore = useTaskStore()
    taskStore.setDemoMode(true)
    await taskStore.inspectNPlusOne('naive')
    expect(taskStore.nPlusOneReportMode).toBe('demo')
    const consoleWrapper = mount(LabConsole)
    expect(consoleWrapper.text()).toContain('推算 SQL 次数（浏览器模拟）')
    expect(consoleWrapper.text()).not.toContain('真实 SQL 次数')

    // Switching mode or rolling the exchange out of the 8-item history must not relabel the report
    taskStore.setDemoMode(false)
    const fillerLiveExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'filler',
      durationMs: 5,
      requestBody: null,
      responseBody: { success: true, data: [], error: null, timestamp: '' },
    }
    taskStore.history = Array.from({ length: 8 }, (_, idx) => ({
      ...fillerLiveExchange,
      requestId: `filler-${idx}`,
    }))
    taskStore.lastExchange = fillerLiveExchange
    await flushPromises()
    expect(taskStore.nPlusOneReportMode).toBe('demo')
    expect(consoleWrapper.text()).toContain('推算 SQL 次数（浏览器模拟）')

    // A subsequent failed live /n-plus-one request (HTTP 500 or network error) must preserve the original report source
    const spy = vi.spyOn(taskApi, 'inspectNPlusOne')
    try {
      spy.mockResolvedValueOnce({
        ...liveNaive,
        status: 500,
        ok: false,
        requestId: 'live-500',
        responseBody: { success: false, data: null, error: { code: 'INTERNAL_ERROR', message: 'boom', fieldErrors: {} }, timestamp: '' },
      })
      await taskStore.inspectNPlusOne('naive')
      await flushPromises()
      expect(taskStore.nPlusOneReportMode).toBe('demo')
      expect(consoleWrapper.text()).toContain('推算 SQL 次数（浏览器模拟）')

      spy.mockRejectedValueOnce(new Error('network down'))
      await taskStore.inspectNPlusOne('fetch-join')
      await flushPromises()
      expect(taskStore.nPlusOneReportMode).toBe('demo')
      expect(consoleWrapper.text()).toContain('推算 SQL 次数（浏览器模拟）')

      // Only a successful live /n-plus-one request updates the report and its source to live
      spy.mockResolvedValueOnce(liveNaive)
      await taskStore.inspectNPlusOne('naive')
      await flushPromises()
      expect(taskStore.nPlusOneReportMode).toBe('live')
      expect(consoleWrapper.text()).toContain('实测 SQL 次数（后端统计）')

      // Switching back to demo and rolling history still preserves live attribution
      taskStore.setDemoMode(true)
      taskStore.history = Array.from({ length: 8 }, (_, idx) => ({
        ...fillerLiveExchange,
        mode: 'demo',
        requestId: `demo-filler-${idx}`,
      }))
      await flushPromises()
      expect(taskStore.nPlusOneReportMode).toBe('live')
      expect(consoleWrapper.text()).toContain('实测 SQL 次数（后端统计）')
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('blocks LabView mode switching while GET /api/tasks is pending and switches cleanly after release', async () => {
    const router = makeTestRouter()
    await router.push('/lab')
    await router.isReady()

    const taskStore = useTaskStore()
    expect(taskStore.isPagesBuild).toBe(false)
    expect(taskStore.useDemo).toBe(false)

    let resolveDelayedLive!: (exchange: HttpExchange) => void
    const delayedLivePromise = new Promise<HttpExchange>((resolve) => {
      resolveDelayedLive = resolve
    })

    const liveInitialExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'live-delayed-1',
      durationMs: 42,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 101,
            title: '延迟返回的真实后端任务',
            done: false,
            priority: 'HIGH',
            version: 0,
            createdAt: '2026-12-10T00:00:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-10T00:00:00Z',
      },
    }

    const liveSecondExchange: HttpExchange = {
      ...liveInitialExchange,
      requestId: 'live-switch-back-2',
      responseBody: {
        success: true,
        data: [
          {
            id: 102,
            title: '切回真实后端后的任务',
            done: false,
            priority: 'MEDIUM',
            version: 0,
            createdAt: '2026-12-10T00:01:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-10T00:01:00Z',
      },
    }

    const demoExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'demo',
      requestId: 'demo-after-release',
      durationMs: 8,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 201,
            title: '浏览器模拟任务',
            done: false,
            priority: 'LOW',
            version: 0,
            createdAt: '2026-12-10T00:02:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-10T00:02:00Z',
      },
    }

    const listSpy = vi.spyOn(taskApi, 'list')
    listSpy.mockImplementationOnce(() => delayedLivePromise)
    listSpy.mockImplementation(async (useDemo) => (useDemo ? demoExchange : liveSecondExchange))

    try {
      const wrapper = mount(LabView, {
        global: { plugins: [router] },
      })
      await flushPromises()

      const liveBtn = wrapper.findAll('button').find(b => b.text().trim() === '真实 Spring Boot (8080)')!
      const demoBtn = wrapper.findAll('button').find(b => b.text().trim() === '浏览器模拟模式')!

      // While initial GET /api/tasks is pending, both buttons are disabled and clicking demo does not switch mode
      expect(taskStore.pending).toBe(true)
      expect((liveBtn.element as HTMLButtonElement).disabled).toBe(true)
      expect((demoBtn.element as HTMLButtonElement).disabled).toBe(true)
      expect(wrapper.find('#lab-pages-mode-note').exists()).toBe(false)

      await demoBtn.trigger('click')
      expect(taskStore.useDemo).toBe(false)
      expect(listSpy).toHaveBeenCalledTimes(1)

      // Release the delayed live response: real data stays in live mode and both buttons become enabled
      resolveDelayedLive(liveInitialExchange)
      await flushPromises()

      expect(taskStore.pending).toBe(false)
      expect(taskStore.useDemo).toBe(false)
      expect(taskStore.lastExchange?.mode).toBe('live')
      expect(taskStore.tasks.map(t => t.title)).toEqual(['延迟返回的真实后端任务'])
      expect((liveBtn.element as HTMLButtonElement).disabled).toBe(false)
      expect((demoBtn.element as HTMLButtonElement).disabled).toBe(false)

      // After release, switching to browser simulation loads demo data
      await demoBtn.trigger('click')
      await flushPromises()

      expect(taskStore.useDemo).toBe(true)
      expect(demoBtn.attributes('aria-pressed')).toBe('true')
      expect(liveBtn.attributes('aria-pressed')).toBe('false')
      expect(taskStore.lastExchange?.mode).toBe('demo')
      expect(taskStore.tasks.map(t => t.title)).toEqual(['浏览器模拟任务'])
      expect(listSpy).toHaveBeenLastCalledWith(true, undefined, '', undefined)

      // Switching back to real Spring Boot also works in local build
      await liveBtn.trigger('click')
      await flushPromises()

      expect(taskStore.useDemo).toBe(false)
      expect(liveBtn.attributes('aria-pressed')).toBe('true')
      expect(demoBtn.attributes('aria-pressed')).toBe('false')
      expect(taskStore.lastExchange?.mode).toBe('live')
      expect(taskStore.tasks.map(t => t.title)).toEqual(['切回真实后端后的任务'])
      expect(listSpy).toHaveBeenLastCalledWith(false, undefined, '', undefined)
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('handles LabTracePanel curl copy success, clipboard rejection/unavailability, and clears feedback on exchange switch', async () => {
    const taskStore = useTaskStore()
    const exchange1: HttpExchange = {
      method: 'POST',
      url: '/api/tasks',
      status: 201,
      ok: true,
      mode: 'demo',
      requestId: 'curl-1',
      durationMs: 11,
      requestBody: { title: '第一条任务', priority: 'HIGH' },
      responseBody: { success: true, data: { id: 1 }, error: null, timestamp: '' },
    }
    const exchange2: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/admin/audit',
      status: 200,
      ok: true,
      mode: 'demo',
      requestId: 'curl-2',
      durationMs: 9,
      requestHeaders: { Authorization: 'Bearer demo-admin-token' },
      requestBody: null,
      responseBody: { success: true, data: { role: 'ADMIN' }, error: null, timestamp: '' },
    }
    taskStore.history = [exchange2, exchange1]
    taskStore.lastExchange = exchange1

    const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    const setClipboard = (value: unknown) => {
      Object.defineProperty(navigator, 'clipboard', {
        value,
        configurable: true,
      })
    }

    try {
      // 1. Clipboard write succeeds -> keeps existing success feedback and hides error fallback
      const writeTextSuccess = vi.fn().mockResolvedValue(undefined)
      setClipboard({ writeText: writeTextSuccess })

      const wrapper = mount(LabTracePanel, {
        props: { inspectedExchange: exchange1 },
      })
      const copyBtn = () => wrapper.find('button.btn-curl')

      await copyBtn().trigger('click')
      await flushPromises()

      expect(writeTextSuccess).toHaveBeenCalledWith(buildCurlCommand(exchange1))
      expect(copyBtn().text()).toContain('✓ 已复制 curl')
      expect(wrapper.find('.curl-copy-status').exists()).toBe(false)
      expect(wrapper.find('textarea.curl-manual-field').exists()).toBe(false)

      // Switching inspected exchange clears active success feedback
      await wrapper.setProps({ inspectedExchange: exchange2 })
      await flushPromises()
      expect(copyBtn().text()).toContain('📋 复制 curl')

      // 2. Clipboard write rejects -> shows accessible alert + readonly selectable command
      const writeTextReject = vi.fn().mockRejectedValue(new Error('NotAllowedError'))
      setClipboard({ writeText: writeTextReject })

      await copyBtn().trigger('click')
      await flushPromises()

      expect(copyBtn().text()).toContain('📋 复制 curl')
      const alertEl = wrapper.find('.curl-copy-status')
      expect(alertEl.exists()).toBe(true)
      expect(alertEl.attributes('role')).toBe('alert')
      expect(alertEl.text()).toContain('无法自动写入剪贴板')

      const manualField = wrapper.find('textarea.curl-manual-field')
      expect(manualField.exists()).toBe(true)
      expect((manualField.element as HTMLTextAreaElement).readOnly).toBe(true)
      expect((manualField.element as HTMLTextAreaElement).value).toBe(buildCurlCommand(exchange2))

      // 3. Switching back to another exchange clears failure feedback and manual field
      await wrapper.setProps({ inspectedExchange: exchange1 })
      await flushPromises()
      expect(wrapper.find('.curl-copy-status').exists()).toBe(false)
      expect(wrapper.find('textarea.curl-manual-field').exists()).toBe(false)

      // 4. Clipboard API unavailable -> shows accessible alert + readonly selectable command
      setClipboard(undefined)

      await copyBtn().trigger('click')
      await flushPromises()

      expect(wrapper.find('.curl-copy-status').attributes('role')).toBe('alert')
      const unavailableField = wrapper.find('textarea.curl-manual-field')
      expect(unavailableField.exists()).toBe(true)
      expect((unavailableField.element as HTMLTextAreaElement).readOnly).toBe(true)
      expect((unavailableField.element as HTMLTextAreaElement).value).toBe(buildCurlCommand(exchange1))

      // 5. Out-of-order concurrent copy attempts on the same exchange: latest attempt wins
      let rejectFirst!: (reason?: unknown) => void
      let resolveSecond!: () => void
      const firstAttempt = new Promise<void>((_, reject) => {
        rejectFirst = reject
      })
      const secondAttempt = new Promise<void>((resolve) => {
        resolveSecond = resolve
      })
      const writeTextOutOfOrder = vi
        .fn()
        .mockImplementationOnce(() => firstAttempt)
        .mockImplementationOnce(() => secondAttempt)
      setClipboard({ writeText: writeTextOutOfOrder })

      await copyBtn().trigger('click')
      await copyBtn().trigger('click')

      resolveSecond()
      await flushPromises()
      expect(copyBtn().text()).toContain('✓ 已复制 curl')
      expect(wrapper.find('.curl-copy-status').exists()).toBe(false)
      expect(wrapper.find('textarea.curl-manual-field').exists()).toBe(false)

      rejectFirst(new Error('Stale clipboard failure'))
      await flushPromises()
      expect(copyBtn().text()).toContain('✓ 已复制 curl')
      expect(wrapper.find('.curl-copy-status').exists()).toBe(false)
      expect(wrapper.find('textarea.curl-manual-field').exists()).toBe(false)

      // 6. Switching exchange A -> B -> A invalidates an in-flight copy attempt started on A
      let rejectBeforeSwitch!: (reason?: unknown) => void
      const inFlightBeforeSwitch = new Promise<void>((_, reject) => {
        rejectBeforeSwitch = reject
      })
      setClipboard({ writeText: vi.fn().mockReturnValueOnce(inFlightBeforeSwitch) })

      await copyBtn().trigger('click')
      await wrapper.setProps({ inspectedExchange: exchange2 })
      await wrapper.setProps({ inspectedExchange: exchange1 })

      rejectBeforeSwitch(new Error('Stale A->B->A failure'))
      await flushPromises()
      expect(copyBtn().text()).toContain('📋 复制 curl')
      expect(wrapper.find('.curl-copy-status').exists()).toBe(false)
      expect(wrapper.find('textarea.curl-manual-field').exists()).toBe(false)
    } finally {
      if (originalClipboardDescriptor) {
        Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor)
      } else {
        delete (navigator as unknown as { clipboard?: unknown }).clipboard
      }
      vi.restoreAllMocks()
    }
  })

  it('allows replaying older Lab history and returning to latest without extra requests while restoring focus', async () => {
    const router = makeTestRouter()
    await router.push('/lab')
    await router.isReady()

    const taskStore = useTaskStore()
    taskStore.setDemoMode(true)

    // Deterministically complete initial task load and two distinct history entries before mounting LabView
    await taskStore.fetchTasks()
    await taskStore.inspectNPlusOne('naive')
    await taskStore.inspectNPlusOne('fetch-join')
    expect(taskStore.pending).toBe(false)

    const wrapper = mount(LabView, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()

      // Switch to stage 6 (JPA & H2 DB) so source focus reflects the inspected exchange
      const jpaStageBtn = wrapper.findAll('button').find(b => b.text().includes('6. JPA & H2 DB'))!
      await jpaStageBtn.trigger('click')
      await flushPromises()

      const historyCountBefore = taskStore.history.length
      expect(historyCountBefore).toBeGreaterThanOrEqual(2)
      expect(wrapper.find('.history-replay-badge').exists()).toBe(false)
      expect(wrapper.find('button.btn-return-latest').exists()).toBe(false)

      const listSpy = vi.spyOn(taskApi, 'list')
      const nPlusOneSpy = vi.spyOn(taskApi, 'inspectNPlusOne')

      // Select the older naive N+1 entry
      const historyBtns = () => wrapper.findAll('button.history-pill-btn')
      const olderNaiveBtn = historyBtns().find(b => b.text().includes('/api/tasks/n-plus-one?mode=naive'))!
      await olderNaiveBtn.trigger('click')
      await flushPromises()

      expect(wrapper.find('.history-replay-badge').exists()).toBe(true)
      expect(wrapper.find('.history-replay-badge').attributes('role')).toBe('status')
      expect(wrapper.find('.history-replay-badge').text()).toContain('正在回看历史请求')
      expect(wrapper.find('button.btn-return-latest').exists()).toBe(true)

      expect(olderNaiveBtn.attributes('aria-pressed')).toBe('true')
      expect(historyBtns()[0].attributes('aria-pressed')).toBe('false')
      expect(wrapper.find('.lab-code-wrap .code-box-header').text()).toContain('TaskService.java')
      expect(wrapper.find('.request-head-row .side-badge').text()).toContain('/api/tasks/n-plus-one?mode=naive')

      // Click "返回最新请求" -> returns to fetch-join without extra requests or new history entries, and focuses latest pill
      const returnBtn = wrapper.find('button.btn-return-latest')
      ;(returnBtn.element as HTMLButtonElement).focus()
      await returnBtn.trigger('click')
      await flushPromises()

      expect(wrapper.find('.history-replay-badge').exists()).toBe(false)
      expect(wrapper.find('button.btn-return-latest').exists()).toBe(false)
      expect(taskStore.history.length).toBe(historyCountBefore)
      expect(listSpy).not.toHaveBeenCalled()
      expect(nPlusOneSpy).not.toHaveBeenCalled()

      const latestBtn = historyBtns()[0]
      expect(latestBtn.attributes('aria-pressed')).toBe('true')
      expect(olderNaiveBtn.attributes('aria-pressed')).toBe('false')
      expect(document.activeElement).toBe(latestBtn.element)
      expect(wrapper.find('.lab-code-wrap .code-box-header').text()).toContain('TaskRepository.java')
      expect(wrapper.find('.request-head-row .side-badge').text()).toContain('/api/tasks/n-plus-one?mode=fetch-join')
    } finally {
      wrapper.unmount()
      vi.restoreAllMocks()
    }
  })

  it('labels Lab history and active exchange by each HttpExchange.mode without mixing Spring Boot and browser simulation', async () => {
    const router = makeTestRouter()
    await router.push('/lab')
    await router.isReady()

    const taskStore = useTaskStore()
    expect(taskStore.isPagesBuild).toBe(false)
    expect(taskStore.useDemo).toBe(false)

    const liveExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'live-src-1',
      durationMs: 18,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 301,
            title: 'Spring Boot 真实任务',
            done: false,
            priority: 'HIGH',
            version: 0,
            createdAt: '2026-12-11T00:00:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-11T00:00:00Z',
      },
    }

    const demoExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'demo',
      requestId: 'demo-src-2',
      durationMs: 6,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 302,
            title: '浏览器模拟任务',
            done: false,
            priority: 'LOW',
            version: 0,
            createdAt: '2026-12-11T00:01:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-11T00:01:00Z',
      },
    }

    const listSpy = vi.spyOn(taskApi, 'list').mockImplementation(async (useDemo) => (
      useDemo ? demoExchange : liveExchange
    ))

    // 1. Send a real Spring Boot request first, then switch to browser simulation and send a demo request
    await taskStore.fetchTasks()
    taskStore.setDemoMode(true)
    await taskStore.fetchTasks()
    expect(taskStore.pending).toBe(false)
    expect(taskStore.history.length).toBe(2)

    listSpy.mockClear()

    const wrapper = mount(LabView, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()

      const historyBtns = () => wrapper.findAll('button.history-pill-btn')
      const requestBadge = () => wrapper.find('.request-head-row .side-badge')

      // Latest is demo (浏览器模拟), older stays live (Spring Boot) even though store.useDemo is true
      expect(historyBtns()[0].text()).toContain('浏览器模拟')
      expect(historyBtns()[0].attributes('aria-pressed')).toBe('true')
      expect(historyBtns()[1].text()).toContain('Spring Boot')
      expect(historyBtns()[1].attributes('aria-pressed')).toBe('false')
      expect(requestBadge().text()).toContain('浏览器模拟')
      expect(wrapper.text()).toContain('浏览器模拟任务')

      // 2. Replay older Spring Boot entry -> badge, replay banner, response JSON, and selection sync to live
      await historyBtns()[1].trigger('click')
      await flushPromises()

      expect(historyBtns()[1].attributes('aria-pressed')).toBe('true')
      expect(historyBtns()[0].attributes('aria-pressed')).toBe('false')
      expect(wrapper.find('.history-replay-badge').text()).toContain('Spring Boot')
      expect(requestBadge().text()).toContain('Spring Boot')
      expect(wrapper.text()).toContain('Spring Boot 真实任务')
      expect(listSpy).not.toHaveBeenCalled()

      // 3. Return to latest -> badge, response JSON, and selection restore to 浏览器模拟 with zero extra requests
      await wrapper.find('button.btn-return-latest').trigger('click')
      await flushPromises()

      expect(wrapper.find('.history-replay-badge').exists()).toBe(false)
      expect(historyBtns()[0].attributes('aria-pressed')).toBe('true')
      expect(historyBtns()[1].attributes('aria-pressed')).toBe('false')
      expect(requestBadge().text()).toContain('浏览器模拟')
      expect(wrapper.text()).toContain('浏览器模拟任务')
      expect(taskStore.history.length).toBe(2)
      expect(listSpy).not.toHaveBeenCalled()
    } finally {
      wrapper.unmount()
      vi.restoreAllMocks()
    }
  })

  it('disables LabConsole status filter buttons while GET /api/tasks is pending and filters cleanly after release', async () => {
    const router = makeTestRouter()
    await router.push('/lab')
    await router.isReady()

    const taskStore = useTaskStore()
    expect(taskStore.isPagesBuild).toBe(false)
    expect(taskStore.useDemo).toBe(false)

    let resolveInitialList!: (exchange: HttpExchange) => void
    const delayedInitialList = new Promise<HttpExchange>((resolve) => {
      resolveInitialList = resolve
    })

    const initialAllExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'status-pending-1',
      durationMs: 25,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 401,
            title: '待办状态任务',
            done: false,
            priority: 'HIGH',
            version: 0,
            createdAt: '2026-12-11T00:00:00Z',
          },
          {
            id: 402,
            title: '已完成状态任务',
            done: true,
            priority: 'MEDIUM',
            version: 0,
            createdAt: '2026-12-11T00:01:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-11T00:01:00Z',
      },
    }

    const doneFilteredExchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks?done=true',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'status-done-2',
      durationMs: 14,
      requestBody: null,
      responseBody: {
        success: true,
        data: [
          {
            id: 402,
            title: '已完成状态任务',
            done: true,
            priority: 'MEDIUM',
            version: 0,
            createdAt: '2026-12-11T00:01:00Z',
          },
        ],
        error: null,
        timestamp: '2026-12-11T00:02:00Z',
      },
    }

    const listSpy = vi.spyOn(taskApi, 'list')
    listSpy.mockImplementationOnce(() => delayedInitialList)
    listSpy.mockResolvedValueOnce(doneFilteredExchange)

    const wrapper = mount(LabView, {
      global: { plugins: [router] },
    })

    try {
      await flushPromises()

      const allBtn = wrapper.findAll('button').find(b => b.text().trim() === '全部')!
      const openBtn = wrapper.findAll('button').find(b => b.text().trim() === '待完成')!
      const doneBtn = wrapper.findAll('button').find(b => b.text().trim() === '已完成')!

      // While initial GET /api/tasks is pending, all three status buttons are disabled and clicking "已完成" has no effect
      expect(taskStore.pending).toBe(true)
      expect((allBtn.element as HTMLButtonElement).disabled).toBe(true)
      expect((openBtn.element as HTMLButtonElement).disabled).toBe(true)
      expect((doneBtn.element as HTMLButtonElement).disabled).toBe(true)
      expect(allBtn.attributes('aria-pressed')).toBe('true')
      expect(openBtn.attributes('aria-pressed')).toBe('false')
      expect(doneBtn.attributes('aria-pressed')).toBe('false')

      await doneBtn.trigger('click')
      expect(taskStore.filter).toBe('all')
      expect(allBtn.attributes('aria-pressed')).toBe('true')
      expect(doneBtn.attributes('aria-pressed')).toBe('false')
      expect(listSpy).toHaveBeenCalledTimes(1)

      // Release the delayed initial GET /api/tasks: buttons become enabled and no extra request was sent
      resolveInitialList(initialAllExchange)
      await flushPromises()

      expect(taskStore.pending).toBe(false)
      expect((allBtn.element as HTMLButtonElement).disabled).toBe(false)
      expect((openBtn.element as HTMLButtonElement).disabled).toBe(false)
      expect((doneBtn.element as HTMLButtonElement).disabled).toBe(false)
      expect(taskStore.lastExchange?.url).toBe('/api/tasks')
      expect(listSpy).toHaveBeenCalledTimes(1)

      // After release, clicking "已完成" sends GET /api/tasks?done=true and updates selection, exchange, and task list
      await doneBtn.trigger('click')
      await flushPromises()

      expect(listSpy).toHaveBeenCalledTimes(2)
      expect(listSpy).toHaveBeenLastCalledWith(false, true, '', undefined)
      expect(taskStore.filter).toBe('done')
      expect(doneBtn.attributes('aria-pressed')).toBe('true')
      expect(allBtn.attributes('aria-pressed')).toBe('false')
      expect(wrapper.find('.request-head-row .side-badge').text()).toContain('/api/tasks?done=true')
      const renderedTitles = wrapper.findAll('.task-list .task-row').map(row => row.text())
      expect(renderedTitles).toHaveLength(1)
      expect(renderedTitles[0]).toContain('已完成状态任务')
    } finally {
      wrapper.unmount()
      vi.restoreAllMocks()
    }
  })

  it('refreshes valid page after paged delete, preserves DELETE trace/history, and recovers on refresh failure', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(false)
    taskStore.pagedMode = true
    taskStore.filter = 'open'
    taskStore.priorityFilter = 'HIGH'
    taskStore.keyword = 'Spring'
    taskStore.page = 1
    taskStore.size = 3
    taskStore.totalElements = 4
    taskStore.totalPages = 2
    taskStore.tasks = [
      { id: 4, title: 'Spring 任务 4', done: false, priority: 'HIGH', version: 0, createdAt: '2026-12-11T00:04:00Z' },
    ]

    const page1Items = [
      { id: 1, title: 'Spring 任务 1', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:01:00Z' },
      { id: 2, title: 'Spring 任务 2', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:02:00Z' },
      { id: 3, title: 'Spring 任务 3', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:03:00Z' },
    ]

    const deleteOkExchange: HttpExchange = {
      method: 'DELETE',
      url: '/api/tasks/4',
      status: 204,
      ok: true,
      mode: 'live',
      requestId: 'del-paged-1',
      durationMs: 12,
      requestBody: null,
      responseBody: null,
    }

    const emptyPage2Exchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/page?page=1&size=3&done=false&priority=HIGH&keyword=Spring',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'get-empty-p2',
      durationMs: 10,
      requestBody: null,
      responseBody: {
        success: true,
        data: { items: [], page: 1, size: 3, totalElements: 3, totalPages: 1 },
        error: null,
        timestamp: '',
      },
    }

    const validPage1Exchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/page?page=0&size=3&done=false&priority=HIGH&keyword=Spring',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'get-valid-p1',
      durationMs: 11,
      requestBody: null,
      responseBody: {
        success: true,
        data: { items: page1Items, page: 0, size: 3, totalElements: 3, totalPages: 1 },
        error: null,
        timestamp: '',
      },
    }

    const removeSpy = vi.spyOn(taskApi, 'remove')
    const listPageSpy = vi.spyOn(taskApi, 'listPage')

    try {
      // 1. Paged delete on out-of-range last page clamps back to page 0 while preserving filters & DELETE exchange
      removeSpy.mockResolvedValueOnce(deleteOkExchange)
      listPageSpy.mockResolvedValueOnce(emptyPage2Exchange)
      listPageSpy.mockResolvedValueOnce(validPage1Exchange)

      await taskStore.deleteTask(4)

      expect(removeSpy).toHaveBeenCalledTimes(1)
      expect(listPageSpy).toHaveBeenNthCalledWith(1, false, false, 'Spring', 1, 3, 'HIGH')
      expect(listPageSpy).toHaveBeenNthCalledWith(2, false, false, 'Spring', 0, 3, 'HIGH')
      expect(taskStore.page).toBe(0)
      expect(taskStore.totalElements).toBe(3)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
      expect(taskStore.lastExchange?.method).toBe('DELETE')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks/4')
      expect(taskStore.history).toHaveLength(1)
      expect(taskStore.history[0].requestId).toBe('del-paged-1')
      expect(taskStore.error).toBe('')

      // 2. Refresh failure after successful delete keeps task removed, keeps DELETE exchange, and recovers via fetchTasks()
      taskStore.page = 1
      taskStore.totalElements = 4
      taskStore.totalPages = 2
      taskStore.tasks = [
        { id: 5, title: 'Spring 任务 5', done: false, priority: 'HIGH', version: 0, createdAt: '2026-12-11T00:05:00Z' },
      ]
      removeSpy.mockResolvedValueOnce({ ...deleteOkExchange, url: '/api/tasks/5', requestId: 'del-paged-2' })
      listPageSpy.mockRejectedValueOnce(new Error('refresh network failed'))

      await taskStore.deleteTask(5)

      expect(taskStore.pending).toBe(false)
      expect(taskStore.tasks).toHaveLength(0)
      expect(taskStore.page).toBe(0)
      expect(taskStore.totalElements).toBe(3)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.lastExchange?.method).toBe('DELETE')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks/5')
      expect(taskStore.history.filter(ex => ex.requestId === 'del-paged-2')).toHaveLength(1)
      expect(taskStore.error).toContain('任务已删除')
      expect(taskStore.error).toContain('刷新失败')

      // Recover via GET refresh without retrying DELETE
      listPageSpy.mockResolvedValueOnce(validPage1Exchange)
      await taskStore.fetchTasks()
      expect(taskStore.error).toBe('')
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
      expect(removeSpy).toHaveBeenCalledTimes(2)

      // 3. 404 delete in paged mode does NOT refresh page list
      listPageSpy.mockClear()
      removeSpy.mockResolvedValueOnce({
        method: 'DELETE',
        url: '/api/tasks/9999',
        status: 404,
        ok: false,
        mode: 'live',
        requestId: 'del-404',
        durationMs: 8,
        requestBody: null,
        responseBody: { success: false, data: null, error: { code: 'NOT_FOUND', message: '任务 #9999 不存在', fieldErrors: {} }, timestamp: '' },
      })
      await taskStore.deleteTask(9999)
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.lastExchange?.status).toBe(404)
      expect(taskStore.error).toContain('不存在')

      // 4. Non-paged delete keeps direct local removal without calling listPage
      taskStore.pagedMode = false
      taskStore.tasks = [...page1Items]
      removeSpy.mockResolvedValueOnce({ ...deleteOkExchange, url: '/api/tasks/1', requestId: 'del-nonpaged' })
      await taskStore.deleteTask(1)
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.tasks.map(t => t.id)).toEqual([2, 3])
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('converges paged delete and normal paged refresh when concurrent deletes shrink totalPages mid-flight', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(false)
    taskStore.pagedMode = true
    taskStore.filter = 'open'
    taskStore.priorityFilter = 'HIGH'
    taskStore.keyword = 'Spring'
    taskStore.size = 3

    const page1Items = [
      { id: 1, title: 'Spring 任务 1', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:01:00Z' },
      { id: 2, title: 'Spring 任务 2', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:02:00Z' },
      { id: 3, title: 'Spring 任务 3', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:03:00Z' },
    ]

    const makePageExchange = (reqPage: number, totalElements: number, totalPages: number, items: typeof page1Items): HttpExchange => ({
      method: 'GET',
      url: `/api/tasks/page?page=${reqPage}&size=3&done=false&priority=HIGH&keyword=Spring`,
      status: 200,
      ok: true,
      mode: 'live',
      requestId: `get-p${reqPage}-t${totalPages}`,
      durationMs: 9,
      requestBody: null,
      responseBody: {
        success: true,
        data: { items, page: reqPage, size: 3, totalElements, totalPages },
        error: null,
        timestamp: '',
      },
    })

    const deleteOkExchange: HttpExchange = {
      method: 'DELETE',
      url: '/api/tasks/7',
      status: 204,
      ok: true,
      mode: 'live',
      requestId: 'del-concurrent-7',
      durationMs: 11,
      requestBody: null,
      responseBody: null,
    }

    const removeSpy = vi.spyOn(taskApi, 'remove')
    const listPageSpy = vi.spyOn(taskApi, 'listPage')

    try {
      // 1. 7 tasks (page 2 of 3), delete #7 -> GET p2 returns 6/2 -> concurrent client deletes to 3/1 -> GET p1 returns 3/1 -> GET p0 converges
      taskStore.page = 2
      taskStore.totalElements = 7
      taskStore.totalPages = 3
      taskStore.tasks = [
        { id: 7, title: 'Spring 任务 7', done: false, priority: 'HIGH', version: 0, createdAt: '2026-12-11T00:07:00Z' },
      ]

      removeSpy.mockResolvedValueOnce(deleteOkExchange)
      listPageSpy
        .mockResolvedValueOnce(makePageExchange(2, 6, 2, []))
        .mockResolvedValueOnce(makePageExchange(1, 3, 1, []))
        .mockResolvedValueOnce(makePageExchange(0, 3, 1, page1Items))

      await taskStore.deleteTask(7)

      expect(listPageSpy).toHaveBeenCalledTimes(3)
      expect(listPageSpy).toHaveBeenNthCalledWith(1, false, false, 'Spring', 2, 3, 'HIGH')
      expect(listPageSpy).toHaveBeenNthCalledWith(2, false, false, 'Spring', 1, 3, 'HIGH')
      expect(listPageSpy).toHaveBeenNthCalledWith(3, false, false, 'Spring', 0, 3, 'HIGH')
      expect(taskStore.page).toBe(0)
      expect(taskStore.totalElements).toBe(3)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
      expect(taskStore.lastExchange?.method).toBe('DELETE')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks/7')
      expect(taskStore.history).toHaveLength(1)
      expect(taskStore.error).toBe('')

      // 2. Bounded retry cap: continuous concurrent shrinks still clamp page legally and show recoverable prompt
      listPageSpy.mockClear()
      taskStore.page = 3
      taskStore.totalElements = 10
      taskStore.totalPages = 4
      taskStore.tasks = [
        { id: 10, title: 'Spring 任务 10', done: false, priority: 'HIGH', version: 0, createdAt: '2026-12-11T00:10:00Z' },
      ]

      removeSpy.mockResolvedValueOnce({ ...deleteOkExchange, url: '/api/tasks/10', requestId: 'del-concurrent-10' })
      listPageSpy
        .mockResolvedValueOnce(makePageExchange(3, 9, 3, []))
        .mockResolvedValueOnce(makePageExchange(2, 6, 2, []))
        .mockResolvedValueOnce(makePageExchange(1, 3, 1, []))

      await taskStore.deleteTask(10)

      expect(listPageSpy).toHaveBeenCalledTimes(3)
      expect(taskStore.page).toBe(0)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.page).toBeLessThan(taskStore.totalPages)
      expect(taskStore.lastExchange?.method).toBe('DELETE')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks/10')
      expect(taskStore.error).toContain('刷新列表 (GET)')

      // 3. Normal paged refresh recovers an already out-of-range page
      listPageSpy.mockClear()
      taskStore.page = 2
      taskStore.totalElements = 7
      taskStore.totalPages = 3
      listPageSpy
        .mockResolvedValueOnce(makePageExchange(2, 3, 1, []))
        .mockResolvedValueOnce(makePageExchange(0, 3, 1, page1Items))

      await taskStore.fetchTasks()

      expect(listPageSpy).toHaveBeenCalledTimes(2)
      expect(listPageSpy).toHaveBeenNthCalledWith(1, false, false, 'Spring', 2, 3, 'HIGH')
      expect(listPageSpy).toHaveBeenNthCalledWith(2, false, false, 'Spring', 0, 3, 'HIGH')
      expect(taskStore.page).toBe(0)
      expect(taskStore.totalElements).toBe(3)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
      expect(taskStore.error).toBe('')
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('clears stale old-page items and keeps page legal when a follow-up page GET fails after an out-of-range response', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(false)
    taskStore.pagedMode = true
    taskStore.filter = 'open'
    taskStore.priorityFilter = 'HIGH'
    taskStore.keyword = 'Spring'
    taskStore.size = 3

    const page1Items = [
      { id: 1, title: 'Spring 任务 1', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:01:00Z' },
      { id: 2, title: 'Spring 任务 2', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:02:00Z' },
      { id: 3, title: 'Spring 任务 3', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:03:00Z' },
    ]
    const stalePage2Leftover = {
      id: 5,
      title: '旧第 2 页残留任务',
      done: false,
      priority: 'HIGH' as const,
      version: 0,
      createdAt: '2026-12-11T00:05:00Z',
    }

    const outOfRangePage2Exchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/page?page=1&size=3&done=false&priority=HIGH&keyword=Spring',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'get-oor-p1',
      durationMs: 9,
      requestBody: null,
      responseBody: {
        success: true,
        data: { items: [], page: 1, size: 3, totalElements: 3, totalPages: 1 },
        error: null,
        timestamp: '',
      },
    }

    const validPage1Exchange: HttpExchange = {
      method: 'GET',
      url: '/api/tasks/page?page=0&size=3&done=false&priority=HIGH&keyword=Spring',
      status: 200,
      ok: true,
      mode: 'live',
      requestId: 'get-recovered-p0',
      durationMs: 10,
      requestBody: null,
      responseBody: {
        success: true,
        data: { items: page1Items, page: 0, size: 3, totalElements: 3, totalPages: 1 },
        error: null,
        timestamp: '',
      },
    }

    const removeSpy = vi.spyOn(taskApi, 'remove')
    const listPageSpy = vi.spyOn(taskApi, 'listPage')

    try {
      // 1. After deleting #4 on page 2 (leaving stale #5), 1st GET returns out-of-range (totalPages=1), follow-up GET fails
      taskStore.page = 1
      taskStore.totalElements = 5
      taskStore.totalPages = 2
      taskStore.tasks = [
        { id: 4, title: '待删任务 4', done: false, priority: 'HIGH', version: 0, createdAt: '2026-12-11T00:04:00Z' },
        stalePage2Leftover,
      ]

      removeSpy.mockResolvedValueOnce({
        method: 'DELETE',
        url: '/api/tasks/4',
        status: 204,
        ok: true,
        mode: 'live',
        requestId: 'del-stale-4',
        durationMs: 11,
        requestBody: null,
        responseBody: null,
      })
      listPageSpy
        .mockResolvedValueOnce(outOfRangePage2Exchange)
        .mockRejectedValueOnce(new Error('follow-up page GET failed'))

      await taskStore.deleteTask(4)

      expect(taskStore.page).toBe(0)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.page).toBeLessThan(taskStore.totalPages)
      expect(taskStore.tasks).toEqual([])
      expect(taskStore.lastExchange?.method).toBe('DELETE')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks/4')
      expect(taskStore.history).toHaveLength(1)
      expect(taskStore.error).toContain('刷新列表 (GET)')

      // Manual refresh recovers cleanly to page 0 without retrying DELETE
      listPageSpy.mockResolvedValueOnce(validPage1Exchange)
      await taskStore.fetchTasks()
      expect(taskStore.error).toBe('')
      expect(taskStore.page).toBe(0)
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
      expect(removeSpy).toHaveBeenCalledTimes(1)

      // 2. Normal paged refresh: out-of-range response followed by HTTP 500 on clamped page clears stale items and recovers on next refresh
      listPageSpy.mockClear()
      taskStore.page = 1
      taskStore.totalElements = 5
      taskStore.totalPages = 2
      taskStore.tasks = [stalePage2Leftover]

      listPageSpy
        .mockResolvedValueOnce(outOfRangePage2Exchange)
        .mockResolvedValueOnce({
          method: 'GET',
          url: '/api/tasks/page?page=0&size=3&done=false&priority=HIGH&keyword=Spring',
          status: 500,
          ok: false,
          mode: 'live',
          requestId: 'get-p0-500',
          durationMs: 12,
          requestBody: null,
          responseBody: { success: false, data: null, error: { code: 'INTERNAL_ERROR', message: '服务端临时错误', fieldErrors: {} }, timestamp: '' },
        })

      await taskStore.fetchTasks()

      expect(taskStore.page).toBe(0)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.tasks).toEqual([])
      expect(taskStore.lastExchange?.status).toBe(500)
      expect(taskStore.error).toContain('服务端临时错误')

      listPageSpy.mockResolvedValueOnce(validPage1Exchange)
      await taskStore.fetchTasks()
      expect(taskStore.error).toBe('')
      expect(taskStore.page).toBe(0)
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3])
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('syncs paged list after create, respects active filters, preserves POST exchange, and recovers on refresh failure', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(false)
    taskStore.pagedMode = true
    taskStore.page = 0
    taskStore.size = 3
    taskStore.totalElements = 3
    taskStore.totalPages = 1

    const initialThree = [
      { id: 1, title: '任务 1', done: false, priority: 'HIGH' as const, version: 0, createdAt: '2026-12-11T00:01:00Z' },
      { id: 2, title: '任务 2', done: false, priority: 'MEDIUM' as const, version: 0, createdAt: '2026-12-11T00:02:00Z' },
      { id: 3, title: '任务 3', done: true, priority: 'LOW' as const, version: 0, createdAt: '2026-12-11T00:03:00Z' },
    ]
    const createdTask4 = {
      id: 4,
      title: '第 4 条新任务',
      done: false,
      priority: 'HIGH' as const,
      version: 0,
      createdAt: '2026-12-11T00:04:00Z',
    }
    taskStore.tasks = [...initialThree]

    const createSpy = vi.spyOn(taskApi, 'create')
    const listPageSpy = vi.spyOn(taskApi, 'listPage')

    try {
      // 1. 3 -> 4 in paged mode: page 1 stays 3 rows, footer updates to 4 items / 2 pages, POST exchange & single history preserved
      createSpy.mockResolvedValueOnce({
        method: 'POST',
        url: '/api/tasks',
        status: 201,
        ok: true,
        mode: 'live',
        requestId: 'post-paged-4',
        durationMs: 12,
        requestBody: { title: createdTask4.title, priority: 'HIGH' },
        responseBody: { success: true, data: createdTask4, error: null, timestamp: '' },
      })
      listPageSpy.mockResolvedValueOnce({
        method: 'GET',
        url: '/api/tasks/page?page=0&size=3',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'get-after-post-4',
        durationMs: 10,
        requestBody: null,
        responseBody: {
          success: true,
          data: { items: initialThree, page: 0, size: 3, totalElements: 4, totalPages: 2 },
          error: null,
          timestamp: '',
        },
      })

      await taskStore.createTask({ title: createdTask4.title, priority: 'HIGH' })

      expect(createSpy).toHaveBeenCalledTimes(1)
      expect(listPageSpy).toHaveBeenCalledWith(false, undefined, '', 0, 3, undefined)
      expect(taskStore.tasks).toHaveLength(3)
      expect(taskStore.totalElements).toBe(4)
      expect(taskStore.totalPages).toBe(2)
      expect(taskStore.page).toBe(0)
      expect(taskStore.lastExchange?.method).toBe('POST')
      expect(taskStore.lastExchange?.url).toBe('/api/tasks')
      expect(taskStore.history).toHaveLength(1)
      expect(taskStore.history[0].requestId).toBe('post-paged-4')
      expect(taskStore.error).toBe('')

      // 2. Created task not matching active filter/priority/keyword is NOT mixed into the filtered page
      listPageSpy.mockClear()
      taskStore.filter = 'done'
      taskStore.priorityFilter = 'LOW'
      taskStore.keyword = '任务 3'
      taskStore.tasks = [initialThree[2]]
      taskStore.totalElements = 1
      taskStore.totalPages = 1

      const nonMatchingTask = {
        id: 5,
        title: '不匹配的新任务',
        done: false,
        priority: 'HIGH' as const,
        version: 0,
        createdAt: '2026-12-11T00:05:00Z',
      }
      createSpy.mockResolvedValueOnce({
        method: 'POST',
        url: '/api/tasks',
        status: 201,
        ok: true,
        mode: 'live',
        requestId: 'post-nonmatch-5',
        durationMs: 11,
        requestBody: { title: nonMatchingTask.title, priority: 'HIGH' },
        responseBody: { success: true, data: nonMatchingTask, error: null, timestamp: '' },
      })
      listPageSpy.mockResolvedValueOnce({
        method: 'GET',
        url: '/api/tasks/page?page=0&size=3&done=true&priority=LOW&keyword=%E4%BB%BB%E5%8A%A1+3',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'get-filtered-after-post-5',
        durationMs: 9,
        requestBody: null,
        responseBody: {
          success: true,
          data: { items: [initialThree[2]], page: 0, size: 3, totalElements: 1, totalPages: 1 },
          error: null,
          timestamp: '',
        },
      })

      await taskStore.createTask({ title: nonMatchingTask.title, priority: 'HIGH' })

      expect(listPageSpy).toHaveBeenCalledWith(false, true, '任务 3', 0, 3, 'LOW')
      expect(taskStore.tasks.map(t => t.id)).toEqual([3])
      expect(taskStore.totalElements).toBe(1)
      expect(taskStore.lastExchange?.requestId).toBe('post-nonmatch-5')

      // 3. Silent GET refresh fails after successful POST -> recoverable prompt, POST preserved, manual refresh recovers without retrying POST
      listPageSpy.mockClear()
      taskStore.filter = 'all'
      taskStore.priorityFilter = 'ALL'
      taskStore.keyword = ''
      taskStore.tasks = [...initialThree]
      taskStore.totalElements = 3
      taskStore.totalPages = 1

      createSpy.mockResolvedValueOnce({
        method: 'POST',
        url: '/api/tasks',
        status: 201,
        ok: true,
        mode: 'live',
        requestId: 'post-refresh-fail-6',
        durationMs: 10,
        requestBody: { title: '刷新失败的新任务', priority: 'MEDIUM' },
        responseBody: { success: true, data: { ...createdTask4, id: 6, title: '刷新失败的新任务' }, error: null, timestamp: '' },
      })
      listPageSpy.mockRejectedValueOnce(new Error('refresh network down'))

      await taskStore.createTask({ title: '刷新失败的新任务', priority: 'MEDIUM' })

      expect(taskStore.pending).toBe(false)
      expect(taskStore.tasks).toHaveLength(3)
      expect(taskStore.lastExchange?.method).toBe('POST')
      expect(taskStore.lastExchange?.requestId).toBe('post-refresh-fail-6')
      expect(taskStore.history.filter(ex => ex.requestId === 'post-refresh-fail-6')).toHaveLength(1)
      expect(taskStore.error).toContain('任务已创建')
      expect(taskStore.error).toContain('刷新列表 (GET)')

      listPageSpy.mockResolvedValueOnce({
        method: 'GET',
        url: '/api/tasks/page?page=0&size=3',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'get-recover-after-post-6',
        durationMs: 9,
        requestBody: null,
        responseBody: {
          success: true,
          data: { items: initialThree, page: 0, size: 3, totalElements: 4, totalPages: 2 },
          error: null,
          timestamp: '',
        },
      })
      await taskStore.fetchTasks()
      expect(taskStore.error).toBe('')
      expect(taskStore.totalElements).toBe(4)
      expect(taskStore.totalPages).toBe(2)
      expect(createSpy).toHaveBeenCalledTimes(3)

      // 4. 400 validation failure in paged mode and non-paged create do NOT call listPage
      listPageSpy.mockClear()
      createSpy.mockResolvedValueOnce({
        method: 'POST',
        url: '/api/tasks',
        status: 400,
        ok: false,
        mode: 'live',
        requestId: 'post-400',
        durationMs: 7,
        requestBody: { title: '   ', priority: 'MEDIUM' },
        responseBody: { success: false, data: null, error: { code: 'VALIDATION_ERROR', message: '请输入任务标题', fieldErrors: { title: '请输入任务标题' } }, timestamp: '' },
      })
      await taskStore.createTask({ title: '   ', priority: 'MEDIUM' })
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.lastExchange?.status).toBe(400)
      expect(taskStore.error).toContain('请输入任务标题')

      taskStore.pagedMode = false
      taskStore.tasks = [...initialThree]
      createSpy.mockResolvedValueOnce({
        method: 'POST',
        url: '/api/tasks',
        status: 201,
        ok: true,
        mode: 'live',
        requestId: 'post-nonpaged',
        durationMs: 8,
        requestBody: { title: createdTask4.title, priority: 'HIGH' },
        responseBody: { success: true, data: createdTask4, error: null, timestamp: '' },
      })
      await taskStore.createTask({ title: createdTask4.title, priority: 'HIGH' })
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.tasks.map(t => t.id)).toEqual([1, 2, 3, 4])
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('syncs paged list after PATCH update, closes inline edit on save even if refresh fails, and keeps edit on PATCH failure', async () => {
    const taskStore = useTaskStore()
    taskStore.setDemoMode(false)
    taskStore.pagedMode = true
    taskStore.page = 0
    taskStore.size = 3

    const doneTask = {
      id: 1,
      title: 'Spring 已完成任务',
      done: true,
      priority: 'HIGH' as const,
      version: 0,
      createdAt: '2026-12-11T00:01:00Z',
    }
    const openTask = {
      ...doneTask,
      done: false,
      version: 1,
    }

    const updateSpy = vi.spyOn(taskApi, 'update')
    const listPageSpy = vi.spyOn(taskApi, 'listPage')

    try {
      // 1. Toggling done -> open under filter='done' syncs totalElements 1 -> 0 and keeps PATCH exchange/single history
      taskStore.filter = 'done'
      taskStore.priorityFilter = 'HIGH'
      taskStore.keyword = 'Spring'
      taskStore.tasks = [doneTask]
      taskStore.totalElements = 1
      taskStore.totalPages = 1

      updateSpy.mockResolvedValueOnce({
        method: 'PATCH',
        url: '/api/tasks/1',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'patch-toggle-1',
        durationMs: 11,
        requestBody: { done: false, version: 0 },
        responseBody: { success: true, data: openTask, error: null, timestamp: '' },
      })
      listPageSpy.mockResolvedValueOnce({
        method: 'GET',
        url: '/api/tasks/page?page=0&size=3&done=true&priority=HIGH&keyword=Spring',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'get-after-patch-1',
        durationMs: 9,
        requestBody: null,
        responseBody: {
          success: true,
          data: { items: [], page: 0, size: 3, totalElements: 0, totalPages: 1 },
          error: null,
          timestamp: '',
        },
      })

      const savedToggle = await taskStore.updateTask(1, { done: false })

      expect(savedToggle).toBe(true)
      expect(listPageSpy).toHaveBeenCalledWith(false, true, 'Spring', 0, 3, 'HIGH')
      expect(taskStore.tasks).toEqual([])
      expect(taskStore.totalElements).toBe(0)
      expect(taskStore.totalPages).toBe(1)
      expect(taskStore.lastExchange?.method).toBe('PATCH')
      expect(taskStore.lastExchange?.requestId).toBe('patch-toggle-1')
      expect(taskStore.history).toHaveLength(1)
      expect(taskStore.error).toBe('')

      // 2. Inline edit in LabConsole: PATCH succeeds & changes priority/title out of filter -> list syncs & inline edit closes
      listPageSpy.mockClear()
      taskStore.filter = 'open'
      taskStore.priorityFilter = 'HIGH'
      taskStore.keyword = 'Spring'
      taskStore.tasks = [openTask]
      taskStore.totalElements = 1
      taskStore.totalPages = 1

      const consoleWrapper = mount(LabConsole)
      try {
        await consoleWrapper.findAll('button').find(b => b.text().trim() === '编辑 (PATCH)')!.trigger('click')
        await consoleWrapper.find('input[aria-label="编辑标题"]').setValue('改为普通标题')
        await consoleWrapper.find('select[aria-label="编辑优先级"]').setValue('LOW')

        const editedOutOfFilter = { ...openTask, title: '改为普通标题', priority: 'LOW' as const, version: 2 }
        updateSpy.mockResolvedValueOnce({
          method: 'PATCH',
          url: '/api/tasks/1',
          status: 200,
          ok: true,
          mode: 'live',
          requestId: 'patch-inline-2',
          durationMs: 10,
          requestBody: { title: '改为普通标题', priority: 'LOW', version: 1 },
          responseBody: { success: true, data: editedOutOfFilter, error: null, timestamp: '' },
        })
        listPageSpy.mockResolvedValueOnce({
          method: 'GET',
          url: '/api/tasks/page?page=0&size=3&done=false&priority=HIGH&keyword=Spring',
          status: 200,
          ok: true,
          mode: 'live',
          requestId: 'get-after-inline-2',
          durationMs: 9,
          requestBody: null,
          responseBody: {
            success: true,
            data: { items: [], page: 0, size: 3, totalElements: 0, totalPages: 1 },
            error: null,
            timestamp: '',
          },
        })

        await consoleWrapper.find('li.task-row form').trigger('submit')
        await flushPromises()

        expect(listPageSpy).toHaveBeenCalledWith(false, false, 'Spring', 0, 3, 'HIGH')
        expect(consoleWrapper.find('input[aria-label="编辑标题"]').exists()).toBe(false)
        expect(taskStore.tasks).toEqual([])
        expect(taskStore.totalElements).toBe(0)
        expect(taskStore.lastExchange?.requestId).toBe('patch-inline-2')

        // 3. Inline edit PATCH succeeds, silent GET refresh fails -> still exits inline edit, keeps PATCH, shows recoverable prompt
        listPageSpy.mockClear()
        taskStore.filter = 'all'
        taskStore.priorityFilter = 'ALL'
        taskStore.keyword = ''
        taskStore.tasks = [openTask]
        taskStore.totalElements = 1
        taskStore.totalPages = 1
        await flushPromises()

        await consoleWrapper.findAll('button').find(b => b.text().trim() === '编辑 (PATCH)')!.trigger('click')
        await consoleWrapper.find('input[aria-label="编辑标题"]').setValue('保存成功但刷新失败')

        updateSpy.mockResolvedValueOnce({
          method: 'PATCH',
          url: '/api/tasks/1',
          status: 200,
          ok: true,
          mode: 'live',
          requestId: 'patch-refresh-fail-3',
          durationMs: 10,
          requestBody: { title: '保存成功但刷新失败', priority: 'HIGH', version: 1 },
          responseBody: { success: true, data: { ...openTask, title: '保存成功但刷新失败', version: 2 }, error: null, timestamp: '' },
        })
        listPageSpy.mockRejectedValueOnce(new Error('paged refresh network error'))

        await consoleWrapper.find('li.task-row form').trigger('submit')
        await flushPromises()

        expect(consoleWrapper.find('input[aria-label="编辑标题"]').exists()).toBe(false)
        expect(taskStore.lastExchange?.requestId).toBe('patch-refresh-fail-3')
        expect(taskStore.history.filter(ex => ex.requestId === 'patch-refresh-fail-3')).toHaveLength(1)
        expect(taskStore.error).toContain('任务已更新')
        expect(taskStore.error).toContain('刷新列表 (GET)')

        // 4. Genuine PATCH failure (400) keeps inline edit open with the user's edited input
        listPageSpy.mockClear()
        await consoleWrapper.findAll('button').find(b => b.text().trim() === '编辑 (PATCH)')!.trigger('click')
        await consoleWrapper.find('input[aria-label="编辑标题"]').setValue('   ')

        updateSpy.mockResolvedValueOnce({
          method: 'PATCH',
          url: '/api/tasks/1',
          status: 400,
          ok: false,
          mode: 'live',
          requestId: 'patch-400',
          durationMs: 8,
          requestBody: { title: '   ', priority: 'HIGH', version: 2 },
          responseBody: { success: false, data: null, error: { code: 'VALIDATION_ERROR', message: '标题不能为空', fieldErrors: { title: '标题不能为空' } }, timestamp: '' },
        })

        await consoleWrapper.find('li.task-row form').trigger('submit')
        await flushPromises()

        expect(listPageSpy).not.toHaveBeenCalled()
        expect(consoleWrapper.find('input[aria-label="编辑标题"]').exists()).toBe(true)
        expect((consoleWrapper.find('input[aria-label="编辑标题"]').element as HTMLInputElement).value).toBe('   ')
        expect(taskStore.error).toContain('标题不能为空')
      } finally {
        consoleWrapper.unmount()
      }

      // 5. 409 conflict in paged mode & non-paged update do NOT call listPage
      listPageSpy.mockClear()
      updateSpy.mockResolvedValueOnce({
        method: 'PATCH',
        url: '/api/tasks/1',
        status: 409,
        ok: false,
        mode: 'live',
        requestId: 'patch-409',
        durationMs: 8,
        requestBody: { done: true, version: -1 },
        responseBody: { success: false, data: null, error: { code: 'CONFLICT', message: '数据已被其他请求修改，请刷新后重试', fieldErrors: {} }, timestamp: '' },
      })
      const saved409 = await taskStore.updateTask(1, { done: true, version: -1 })
      expect(saved409).toBe(false)
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.lastExchange?.status).toBe(409)

      taskStore.pagedMode = false
      taskStore.tasks = [openTask]
      updateSpy.mockResolvedValueOnce({
        method: 'PATCH',
        url: '/api/tasks/1',
        status: 200,
        ok: true,
        mode: 'live',
        requestId: 'patch-nonpaged',
        durationMs: 8,
        requestBody: { done: true, version: 1 },
        responseBody: { success: true, data: { ...openTask, done: true, version: 2 }, error: null, timestamp: '' },
      })
      const savedNonPaged = await taskStore.updateTask(1, { done: true })
      expect(savedNonPaged).toBe(true)
      expect(listPageSpy).not.toHaveBeenCalled()
      expect(taskStore.tasks[0].done).toBe(true)
    } finally {
      vi.restoreAllMocks()
    }
  })

  it('traps Tab/Shift+Tab in GlobalSearchModal, restores focus on close, and scopes Arrow/Enter to input or results', async () => {
    const router = makeTestRouter()
    await router.push('/start')
    await router.isReady()

    const wrapper = mount(App, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()

      const dirBtn = wrapper.findAll('button.dir-seg-btn')[0].element as HTMLButtonElement
      const searchTrigger = wrapper.find('button.search-trigger-btn').element as HTMLButtonElement
      dirBtn.focus()
      expect(document.activeElement).toBe(dirBtn)

      // 1. Open via Ctrl+K -> focuses search input immediately
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await vi.dynamicImportSettled()
      await flushPromises()

      const getDialog = () => document.body.querySelector<HTMLElement>('[role="dialog"][aria-label="全站快速检索"]')
      const getInput = () => getDialog()?.querySelector<HTMLInputElement>('input[type="search"]') ?? null
      const getCloseBtn = () => getDialog()?.querySelector<HTMLButtonElement>('.search-input-row button.btn-ghost') ?? null
      const getResultBtns = () => Array.from(getDialog()?.querySelectorAll<HTMLButtonElement>('button.search-item') ?? [])

      expect(getDialog()).not.toBeNull()
      expect(document.activeElement).toBe(getInput())

      // 2. Empty results: Tab from Esc wraps to input, Shift+Tab from input wraps to Esc
      const inputEl = getInput()!
      inputEl.value = '___no_matching_query_xyz___'
      inputEl.dispatchEvent(new Event('input', { bubbles: true }))
      await flushPromises()
      expect(getResultBtns()).toHaveLength(0)

      const closeBtn = getCloseBtn()!
      closeBtn.focus()
      const tabFromClose = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      closeBtn.dispatchEvent(tabFromClose)
      expect(tabFromClose.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(inputEl)

      const shiftTabFromInput = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
      inputEl.dispatchEvent(shiftTabFromInput)
      expect(shiftTabFromInput.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(closeBtn)

      // 3. Escape closes modal and restores focus to previous usable element (dirBtn)
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      // 4. With results: Shift+Tab wraps to last result, Tab from last wraps to input, Enter on Esc is NOT intercepted
      const tempBtn = document.createElement('button')
      tempBtn.type = 'button'
      tempBtn.textContent = '临时按钮'
      document.body.appendChild(tempBtn)
      tempBtn.focus()
      expect(document.activeElement).toBe(tempBtn)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await flushPromises()
      await flushPromises()

      const inputEl2 = getInput()!
      const closeBtn2 = getCloseBtn()!
      const resultBtns = getResultBtns()
      expect(resultBtns.length).toBeGreaterThanOrEqual(2)
      expect(document.activeElement).toBe(inputEl2)

      const shiftTabToLast = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
      inputEl2.dispatchEvent(shiftTabToLast)
      expect(shiftTabToLast.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(resultBtns[resultBtns.length - 1])

      const tabFromLast = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      resultBtns[resultBtns.length - 1].dispatchEvent(tabFromLast)
      expect(tabFromLast.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(inputEl2)

      // Focusing Esc close button: Enter/ArrowDown must NOT be intercepted for result selection
      closeBtn2.focus()
      const enterOnClose = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      closeBtn2.dispatchEvent(enterOnClose)
      expect(enterOnClose.defaultPrevented).toBe(false)
      expect(router.currentRoute.value.path).toBe('/start')

      // Reset activeIdx to index 0 after earlier Shift+Tab wrap, then test ArrowDown in input context
      resultBtns[0].focus()
      await flushPromises()
      inputEl2.focus()
      const arrowDown = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
      inputEl2.dispatchEvent(arrowDown)
      await flushPromises()
      expect(arrowDown.defaultPrevented).toBe(true)
      expect(resultBtns[1].classList.contains('is-selected')).toBe(true)
      expect(document.activeElement).toBe(inputEl2)

      // Remove previously focused tempBtn before closing -> fallback focus goes to search trigger button
      tempBtn.remove()
      closeBtn2.click()
      await flushPromises()
      expect(getDialog()).toBeNull()
      expect(document.activeElement).toBe(searchTrigger)

      // 5. Focused first result + mouseenter on second result: Enter on first result must NOT be intercepted for hovered item
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await flushPromises()
      await flushPromises()

      const defaultResults = getResultBtns()
      expect(defaultResults.length).toBeGreaterThanOrEqual(2)
      defaultResults[0].focus()
      defaultResults[1].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }))
      await flushPromises()
      expect(defaultResults[1].classList.contains('is-selected')).toBe(true)
      expect(document.activeElement).toBe(defaultResults[0])

      const enterOnFocusedResult = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      defaultResults[0].dispatchEvent(enterOnFocusedResult)
      expect(enterOnFocusedResult.defaultPrevented).toBe(false)
      expect(router.currentRoute.value.path).toBe('/start')

      // Close before testing route-unmount focus fallback
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()

      // 6. Focus link inside /start main content -> Ctrl+K -> click search result to /guide -> waits for navigation & falls back to searchTrigger
      const mainLink = wrapper.find('#main-content a').element as HTMLAnchorElement
      mainLink.focus()
      expect(document.activeElement).toBe(mainLink)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await flushPromises()
      await flushPromises()

      const navInput = getInput()!
      navInput.value = 'pom.xml'
      navInput.dispatchEvent(new Event('input', { bubbles: true }))
      await flushPromises()

      const pomResult = getResultBtns().find(btn => btn.textContent?.includes('backend/pom.xml'))
      expect(pomResult).toBeTruthy()
      pomResult!.click()
      await flushPromises()
      await flushPromises()

      expect(getDialog()).toBeNull()
      expect(router.currentRoute.value.path).toBe('/guide')
      expect(mainLink.isConnected).toBe(false)
      expect(document.activeElement).toBe(searchTrigger)
    } finally {
      wrapper.unmount()
    }
  })

  it('traps focus in ShortcutHelpModal, restores focus on all close paths, and enforces mutual exclusion with GlobalSearchModal', async () => {
    const router = makeTestRouter()
    await router.push('/start')
    await router.isReady()

    const wrapper = mount(App, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()

      const dirBtn = wrapper.findAll('button.dir-seg-btn')[0].element as HTMLButtonElement
      const searchTrigger = wrapper.find('button.search-trigger-btn').element as HTMLButtonElement
      const getModals = () => Array.from(document.body.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]'))
      const getHelpDialog = () => document.body.querySelector<HTMLElement>('[role="dialog"][aria-label="键盘快捷键速查"]')
      const getHelpCloseBtn = () => getHelpDialog()?.querySelector<HTMLButtonElement>('.shortcut-header button.btn-ghost') ?? null
      const getSearchDialog = () => document.body.querySelector<HTMLElement>('[role="dialog"][aria-label="全站快速检索"]')
      const getSearchInput = () => getSearchDialog()?.querySelector<HTMLInputElement>('input[type="search"]') ?? null
      const getSearchResults = () => Array.from(getSearchDialog()?.querySelectorAll<HTMLButtonElement>('button.search-item') ?? [])

      // 1. Focus direction button -> press ? -> Help opens, focuses Esc 关闭, traps Tab/Shift+Tab
      dirBtn.focus()
      expect(document.activeElement).toBe(dirBtn)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await vi.dynamicImportSettled()
      await flushPromises()

      expect(getModals()).toHaveLength(1)
      expect(getHelpDialog()).not.toBeNull()
      const helpCloseBtn = getHelpCloseBtn()!
      expect(document.activeElement).toBe(helpCloseBtn)

      const tabInHelp = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      helpCloseBtn.dispatchEvent(tabInHelp)
      expect(tabInHelp.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(helpCloseBtn)

      const shiftTabInHelp = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
      helpCloseBtn.dispatchEvent(shiftTabInHelp)
      expect(shiftTabInHelp.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(helpCloseBtn)

      // 2. Close Help via Escape, ?, close button, and backdrop -> all restore focus to dirBtn
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).not.toBeNull()
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      getHelpCloseBtn()!.click()
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      getHelpDialog()!.click()
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      // 3. Help open -> Ctrl+K switches cleanly to Search (only 1 modal) -> closing Search restores original dirBtn focus
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).not.toBeNull()

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await vi.dynamicImportSettled()
      await flushPromises()

      expect(getModals()).toHaveLength(1)
      expect(getHelpDialog()).toBeNull()
      expect(getSearchDialog()).not.toBeNull()
      const searchInput = getSearchInput()!
      expect(document.activeElement).toBe(searchInput)

      // 4. While Search is open: ? in search input is NOT prevented and does not open Help; ? on result button does not open Help
      const qInInput = new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true })
      searchInput.dispatchEvent(qInInput)
      await flushPromises()
      expect(qInInput.defaultPrevented).toBe(false)
      expect(getHelpDialog()).toBeNull()
      expect(getModals()).toHaveLength(1)

      const firstResult = getSearchResults()[0]
      expect(firstResult).toBeTruthy()
      firstResult.focus()
      const qOnResult = new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true })
      firstResult.dispatchEvent(qOnResult)
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(getModals()).toHaveLength(1)

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getSearchDialog()).toBeNull()
      expect(document.activeElement).toBe(dirBtn)

      // 5. Fallback when element focused before opening Help is removed -> restores focus to searchTrigger
      const tempBtn = document.createElement('button')
      tempBtn.type = 'button'
      tempBtn.textContent = '临时帮助触发'
      document.body.appendChild(tempBtn)
      tempBtn.focus()

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).not.toBeNull()

      tempBtn.remove()
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(document.activeElement).toBe(searchTrigger)
    } finally {
      wrapper.unmount()
    }
  })

  it('ignores LearnView ArrowLeft/ArrowRight navigation while shortcut help or global search modal is open and restores it on close', async () => {
    const router = makeTestRouter()
    await router.push('/learn/fe-1-2')
    await router.isReady()

    const wrapper = mount(App, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      const getHelpDialog = () => document.body.querySelector<HTMLElement>('[role="dialog"][aria-label="键盘快捷键速查"]')
      const getHelpCloseBtn = () => getHelpDialog()?.querySelector<HTMLButtonElement>('.shortcut-header button.btn-ghost') ?? null
      const getSearchDialog = () => document.body.querySelector<HTMLElement>('[role="dialog"][aria-label="全站快速检索"]')
      const getSearchResults = () => Array.from(getSearchDialog()?.querySelectorAll<HTMLButtonElement>('button.search-item') ?? [])

      // 1. Open shortcut help on /learn/fe-1-2 -> ArrowRight & ArrowLeft must NOT change background lesson
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }))
      await vi.dynamicImportSettled()
      await flushPromises()
      expect(getHelpDialog()).not.toBeNull()
      expect(document.activeElement).toBe(getHelpCloseBtn())

      getHelpCloseBtn()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      getHelpCloseBtn()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      // 2. Switch to global search via Ctrl+K -> ArrowLeft/ArrowRight on result button must NOT change background lesson
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }))
      await vi.dynamicImportSettled()
      await flushPromises()
      expect(getHelpDialog()).toBeNull()
      expect(getSearchDialog()).not.toBeNull()

      const firstResult = getSearchResults()[0]
      expect(firstResult).toBeTruthy()
      firstResult.focus()
      firstResult.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      firstResult.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      // 3. Close search modal -> ArrowRight & ArrowLeft immediately navigate lessons again, while modifier keys remain ignored
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(getSearchDialog()).toBeNull()

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-3')

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }))
      await flushPromises()
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-2')
    } finally {
      wrapper.unmount()
    }
  })

  it('resumes each track lesson when switching direction on /learn, preserves direct links, avoids redirecting on other pages, and survives reload', async () => {
    const router = makeTestRouter()
    await router.push('/learn/fe-1-3')
    await router.isReady()

    let wrapper = mount(App, {
      attachTo: document.body,
      global: { plugins: [router] },
    })

    try {
      await flushPromises()
      const store = useLearningStore()
      const getFeToBeBtn = () => wrapper.findAll('button.dir-seg-btn').find(b => b.text().trim() === '前端 → 后端')!
      const getBeToFeBtn = () => wrapper.findAll('button.dir-seg-btn').find(b => b.text().trim() === '后端 → 前端')!

      // 1. No prior java-to-vue record: switching from /learn/fe-1-3 falls back to be-1-1 and syncs URL
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-3')
      expect(store.direction).toBe('vue-to-java')
      expect(store.lastLessonByDir['vue-to-java']).toBe('fe-1-3')

      await getBeToFeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.params.lessonId).toBe('be-1-1')
      expect(store.lastLessonByDir['java-to-vue']).toBe('be-1-1')
      expect(store.lastLessonByDir['vue-to-java']).toBe('fe-1-3')

      // 2. Direct links set each track's resume position; bidirectional topbar switching preserves both
      await router.push('/learn/be-2-1')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.params.lessonId).toBe('be-2-1')
      expect(store.lastLessonByDir['java-to-vue']).toBe('be-2-1')

      await router.push('/learn/fe-1-3')
      await flushPromises()
      expect(store.direction).toBe('vue-to-java')
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-3')

      await getBeToFeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.params.lessonId).toBe('be-2-1')
      expect(store.lastLessonByDir['java-to-vue']).toBe('be-2-1')

      // 3. Repeatedly clicking the already-active direction does not alter the current lesson
      await getBeToFeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.params.lessonId).toBe('be-2-1')

      await getFeToBeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('vue-to-java')
      expect(router.currentRoute.value.params.lessonId).toBe('fe-1-3')

      // 4. Direct share link to another be-* lesson still opens that exact lesson and switches direction
      await router.push('/learn/be-1-2')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.params.lessonId).toBe('be-1-2')
      expect(store.lastLessonByDir['java-to-vue']).toBe('be-1-2')

      // 5. Switching direction on non-/learn routes does not redirect to /learn
      await router.push('/start')
      await flushPromises()
      await getFeToBeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('vue-to-java')
      expect(router.currentRoute.value.path).toBe('/start')

      await getBeToFeBtn().trigger('click')
      await flushPromises()
      expect(store.direction).toBe('java-to-vue')
      expect(router.currentRoute.value.path).toBe('/start')

      // 6. Simulated page reload restores persisted per-direction resume positions
      wrapper.unmount()
      setActivePinia(createPinia())
      const reloadedRouter = makeTestRouter()
      await reloadedRouter.push('/learn/be-1-2')
      await reloadedRouter.isReady()

      wrapper = mount(App, {
        attachTo: document.body,
        global: { plugins: [reloadedRouter] },
      })
      await flushPromises()

      await getFeToBeBtn().trigger('click')
      await flushPromises()
      expect(reloadedRouter.currentRoute.value.params.lessonId).toBe('fe-1-3')

      await getBeToFeBtn().trigger('click')
      await flushPromises()
      expect(reloadedRouter.currentRoute.value.params.lessonId).toBe('be-1-2')
    } finally {
      wrapper.unmount()
    }
  })
})
