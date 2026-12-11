import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { taskApi } from '@/api/client'
import type {
  ApiResponse,
  AuthRole,
  CreateTaskRequest,
  HttpExchange,
  NPlusOneMode,
  NPlusOneReport,
  PageResponse,
  Task,
  TaskPriority,
  TaskStats,
  UpdateTaskRequest,
} from '@/types/task'

export const useTaskStore = defineStore('tasks', () => {
  const isPagesBuild = import.meta.env.MODE === 'pages'
  const useDemo = ref<boolean>(isPagesBuild)
  const tasks = ref<Task[]>([])
  const stats = ref<TaskStats | null>(null)
  const nPlusOneReport = ref<NPlusOneReport | null>(null)
  const nPlusOneReportMode = ref<HttpExchange['mode'] | null>(null)
  const filter = ref<'all' | 'open' | 'done'>('all')
  const priorityFilter = ref<'ALL' | TaskPriority>('ALL')
  const keyword = ref('')
  const pagedMode = ref(false)
  const page = ref(0)
  const size = ref(3)
  const totalElements = ref(0)
  const totalPages = ref(1)
  const pending = ref(false)
  const error = ref('')
  const lastExchange = ref<HttpExchange | null>(null)
  const history = ref<HttpExchange[]>([])

  const filteredTasks = computed(() => {
    return tasks.value.filter(t => {
      if (filter.value === 'open' && t.done) return false
      if (filter.value === 'done' && !t.done) return false
      if (priorityFilter.value !== 'ALL' && t.priority !== priorityFilter.value) return false
      return true
    })
  })

  function recordExchange(exchange: HttpExchange) {
    lastExchange.value = exchange
    history.value = [exchange, ...history.value].slice(0, 8)
    if (!exchange.ok) {
      const env = exchange.responseBody as ApiResponse<unknown> | null
      error.value = env?.error?.message || `HTTP ${exchange.status} 请求失败`
    } else {
      error.value = ''
    }
  }

  const MAX_PAGE_SYNC_ATTEMPTS = 3

  type PagedLoadResult =
    | { status: 'ok'; exchange: HttpExchange; data: PageResponse<Task> }
    | { status: 'exhausted'; exchange: HttpExchange }
    | { status: 'http-error'; exchange: HttpExchange }
    | { status: 'invalid-payload'; exchange: HttpExchange }
    | { status: 'network-error'; err: unknown }

  function formatNetworkError(err: unknown): string {
    return err instanceof DOMException && err.name === 'TimeoutError'
      ? '请求超时（>8s），请检查后端服务状态。'
      : '网络请求未到达后端。请确认 Spring Boot 已在 8080 端口启动，或切换至「浏览器模拟模式」。'
  }

  function getQueryFilters() {
    const doneParam = filter.value === 'all' ? undefined : filter.value === 'done'
    const prioParam = priorityFilter.value === 'ALL' ? undefined : priorityFilter.value
    return { doneParam, prioParam }
  }

  function applyPageResponse(data: PageResponse<Task>) {
    tasks.value = data.items
    totalElements.value = data.totalElements
    totalPages.value = Math.max(1, data.totalPages)
  }

  function clampPageToValidRange() {
    if (page.value >= totalPages.value) {
      page.value = Math.max(0, totalPages.value - 1)
    }
  }

  async function loadConvergedPage(): Promise<PagedLoadResult> {
    const { doneParam, prioParam } = getQueryFilters()
    let lastPageExchange!: HttpExchange

    try {
      for (let attempt = 0; attempt < MAX_PAGE_SYNC_ATTEMPTS; attempt++) {
        lastPageExchange = await taskApi.listPage(
          useDemo.value,
          doneParam,
          keyword.value,
          page.value,
          size.value,
          prioParam,
        )
        if (!lastPageExchange.ok) {
          clampPageToValidRange()
          return { status: 'http-error', exchange: lastPageExchange }
        }
        const data = (lastPageExchange.responseBody as ApiResponse<PageResponse<Task>> | null)?.data
        if (!data) {
          clampPageToValidRange()
          return { status: 'invalid-payload', exchange: lastPageExchange }
        }

        const nextTotalPages = Math.max(1, data.totalPages)
        totalElements.value = data.totalElements
        totalPages.value = nextTotalPages
        if (page.value < nextTotalPages) {
          applyPageResponse(data)
          return { status: 'ok', exchange: lastPageExchange, data }
        }

        tasks.value = []
        page.value = nextTotalPages - 1
      }

      tasks.value = []
      clampPageToValidRange()
      return { status: 'exhausted', exchange: lastPageExchange }
    } catch (err) {
      clampPageToValidRange()
      return { status: 'network-error', err }
    }
  }

  async function syncPagedListAfterMutation(actionLabel: '创建' | '更新' | '删除') {
    const result = await loadConvergedPage()
    if (result.status === 'ok') return
    if (result.status === 'exhausted') {
      error.value = `任务已${actionLabel}，但分页数据持续变化未能同步，请点击「刷新列表 (GET)」重新加载。`
      return
    }
    error.value = `任务已${actionLabel}，但分页列表刷新失败，请点击「刷新列表 (GET)」重新同步。`
  }

  async function runAction<T>(
    fn: () => Promise<HttpExchange>,
    onSuccess?: (data: T, exchange: HttpExchange) => void | Promise<void>,
  ) {
    if (pending.value) return
    pending.value = true
    error.value = ''
    try {
      const exchange = await fn()
      recordExchange(exchange)
      if (exchange.ok && onSuccess) {
        const envelope = exchange.responseBody as ApiResponse<T> | null
        await onSuccess((envelope?.data ?? null) as T, exchange)
      }
    } catch (err) {
      error.value = formatNetworkError(err)
    } finally {
      pending.value = false
    }
  }

  async function fetchTasks() {
    const { doneParam, prioParam } = getQueryFilters()
    if (pagedMode.value) {
      if (pending.value) return
      pending.value = true
      error.value = ''
      try {
        const result = await loadConvergedPage()
        if (result.status === 'network-error') {
          error.value = formatNetworkError(result.err)
          return
        }
        recordExchange(result.exchange)
        if (result.status === 'exhausted') {
          error.value = '分页数据持续变化未能同步，请再次点击「刷新列表 (GET)」重新加载。'
        } else if (result.status === 'invalid-payload') {
          error.value = '分页响应数据格式异常，请再次点击「刷新列表 (GET)」重新加载。'
        }
      } finally {
        pending.value = false
      }
      return
    }
    await runAction<Task[]>(
      () => taskApi.list(useDemo.value, doneParam, keyword.value, prioParam),
      (data) => {
        if (Array.isArray(data)) {
          tasks.value = data
          totalElements.value = data.length
          totalPages.value = 1
        }
      },
    )
  }

  async function fetchStats() {
    await runAction<TaskStats>(
      () => taskApi.stats(useDemo.value),
      (data) => {
        if (data) stats.value = data
      },
    )
  }

  async function createTask(input: CreateTaskRequest) {
    await runAction<Task>(
      () => taskApi.create(useDemo.value, input),
      async (created) => {
        if (!created) return
        if (pagedMode.value) {
          await syncPagedListAfterMutation('创建')
          return
        }
        tasks.value = [...tasks.value, created]
      },
    )
  }

  async function updateTask(id: number, input: UpdateTaskRequest): Promise<boolean> {
    const current = tasks.value.find(t => t.id === id)
    const payload: UpdateTaskRequest =
      input.version === undefined && current ? { ...input, version: current.version } : input
    let updatedOk = false
    await runAction<Task>(
      () => taskApi.update(useDemo.value, id, payload),
      async (updated) => {
        updatedOk = true
        if (updated) {
          tasks.value = tasks.value.map(t => (t.id === id ? updated : t))
        }
        if (pagedMode.value) {
          await syncPagedListAfterMutation('更新')
        }
      },
    )
    return updatedOk
  }

  async function deleteTask(id: number) {
    await runAction<null>(
      () => taskApi.remove(useDemo.value, id),
      async () => {
        tasks.value = tasks.value.filter(t => t.id !== id)
        if (!pagedMode.value) return
        totalElements.value = Math.max(0, totalElements.value - 1)
        totalPages.value = Math.max(1, Math.ceil(totalElements.value / size.value))
        await syncPagedListAfterMutation('删除')
      },
    )
  }

  async function checkAdminAudit(role: AuthRole) {
    await runAction<Record<string, unknown>>(() => taskApi.adminAudit(useDemo.value, role))
  }

  async function inspectNPlusOne(mode: NPlusOneMode) {
    await runAction<NPlusOneReport>(
      () => taskApi.inspectNPlusOne(useDemo.value, mode),
      (data, exchange) => {
        if (data) {
          nPlusOneReport.value = data
          nPlusOneReportMode.value = exchange.mode
        }
      },
    )
  }

  function setDemoMode(next: boolean) {
    useDemo.value = next
    error.value = ''
  }

  return {
    isPagesBuild,
    useDemo,
    tasks,
    stats,
    nPlusOneReport,
    nPlusOneReportMode,
    filter,
    priorityFilter,
    keyword,
    pagedMode,
    page,
    size,
    totalElements,
    totalPages,
    filteredTasks,
    pending,
    error,
    lastExchange,
    history,
    fetchTasks,
    fetchStats,
    createTask,
    updateTask,
    deleteTask,
    checkAdminAudit,
    inspectNPlusOne,
    setDemoMode,
  }
})
