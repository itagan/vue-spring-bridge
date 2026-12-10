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
  TaskWithSubtasks,
  UpdateTaskRequest,
} from '@/types/task'

let nextId = 4
let cachedDemoStats: TaskStats | null = null
let demoTasks: Task[] = [
  {
    id: 1,
    title: '对比 JS EventLoop 与 JVM 线程池',
    done: true,
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 3600_000 * 3).toISOString(),
    version: 0,
  },
  {
    id: 2,
    title: '用 TypeScript + Pinia 管理任务状态',
    done: false,
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 3600_000 * 2).toISOString(),
    version: 0,
  },
  {
    id: 3,
    title: '调试 Spring @Transactional 与 JPA',
    done: false,
    priority: 'LOW',
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
    version: 0,
  },
]

function makeRequestId(): string {
  return Math.random().toString(16).slice(2, 10)
}

function okEnvelope<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    error: null,
    timestamp: new Date().toISOString(),
  }
}

function errorEnvelope(
  code: string,
  message: string,
  fieldErrors: Record<string, string> = {},
): ApiResponse<null> {
  return {
    success: false,
    data: null,
    error: { code, message, fieldErrors },
    timestamp: new Date().toISOString(),
  }
}

function buildExchange(
  method: HttpExchange['method'],
  url: string,
  status: number,
  requestBody: unknown | null,
  responseBody: unknown | null,
  startMs: number,
): HttpExchange {
  return {
    method,
    url,
    status,
    ok: status >= 200 && status < 300,
    mode: 'demo',
    requestId: 'demo-' + makeRequestId(),
    durationMs: Math.max(1, Math.round(performance.now() - startMs)),
    requestBody,
    responseBody,
  }
}

export async function runDemoList(
  done?: boolean,
  keyword?: string,
  priority?: TaskPriority,
): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 40))
  const validPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH']
  if (priority !== undefined && !validPriorities.includes(priority)) {
    return buildExchange(
      'GET',
      `/api/tasks?priority=${encodeURIComponent(String(priority))}`,
      400,
      null,
      errorEnvelope('BAD_REQUEST', "参数 'priority' 类型或枚举值不合法"),
      start,
    )
  }
  const kw = (keyword ?? '').trim().toLowerCase()
  const list = demoTasks.filter(
    t =>
      (done === undefined || t.done === done) &&
      (priority === undefined || t.priority === priority) &&
      (!kw || t.title.toLowerCase().includes(kw)),
  )
  const params = new URLSearchParams()
  if (done !== undefined) params.set('done', String(done))
  if (priority !== undefined) params.set('priority', priority)
  if (kw) params.set('keyword', kw)
  const qs = params.toString()
  const url = qs ? `/api/tasks?${qs}` : '/api/tasks'
  return buildExchange('GET', url, 200, null, okEnvelope(list), start)
}

export async function runDemoStats(): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, cachedDemoStats ? 8 : 35))
  if (cachedDemoStats) {
    return {
      ...buildExchange('GET', '/api/tasks/stats', 200, null, okEnvelope(cachedDemoStats), start),
      cacheStatus: 'HIT',
    }
  }
  const doneCount = demoTasks.filter(t => t.done).length
  const byPriority: Record<TaskPriority, number> = { LOW: 0, MEDIUM: 0, HIGH: 0 }
  for (const t of demoTasks) {
    byPriority[t.priority] = (byPriority[t.priority] ?? 0) + 1
  }
  const stats: TaskStats = {
    total: demoTasks.length,
    doneCount,
    openCount: demoTasks.length - doneCount,
    byPriority,
  }
  cachedDemoStats = stats
  return {
    ...buildExchange('GET', '/api/tasks/stats', 200, null, okEnvelope(stats), start),
    cacheStatus: 'MISS',
  }
}

export async function runDemoPage(
  done?: boolean,
  keyword?: string,
  page = 0,
  size = 3,
  priority?: TaskPriority,
): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 40))
  const kw = (keyword ?? '').trim().toLowerCase()
  const filtered = demoTasks.filter(
    t =>
      (done === undefined || t.done === done) &&
      (priority === undefined || t.priority === priority) &&
      (!kw || t.title.toLowerCase().includes(kw)),
  )
  const safeSize = Math.min(Math.max(1, size), 50)
  const safePage = Math.max(0, page)
  const from = safePage * safeSize
  const items = filtered.slice(from, from + safeSize)
  const totalElements = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize))
  const params = new URLSearchParams({ page: String(safePage), size: String(safeSize) })
  if (done !== undefined) params.set('done', String(done))
  if (priority !== undefined) params.set('priority', priority)
  if (kw) params.set('keyword', kw)
  const payload: PageResponse<Task> = { items, page: safePage, size: safeSize, totalElements, totalPages }
  return buildExchange('GET', `/api/tasks/page?${params.toString()}`, 200, null, okEnvelope(payload), start)
}

export async function runDemoCreate(input: CreateTaskRequest): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 45))
  const validPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH']
  if (input.priority !== undefined && !validPriorities.includes(input.priority)) {
    return buildExchange(
      'POST',
      '/api/tasks',
      400,
      input,
      errorEnvelope('INVALID_JSON', '请求体 JSON 格式或字段类型有误'),
      start,
    )
  }
  const trimmed = (input.title ?? '').trim()
  if (!trimmed) {
    return buildExchange(
      'POST',
      '/api/tasks',
      400,
      input,
      errorEnvelope('VALIDATION_ERROR', '请输入任务标题', { title: '请输入任务标题' }),
      start,
    )
  }
  if (trimmed.length > 80) {
    return buildExchange(
      'POST',
      '/api/tasks',
      400,
      input,
      errorEnvelope('VALIDATION_ERROR', '标题最多 80 个字符', { title: '标题最多 80 个字符' }),
      start,
    )
  }
  const priority: TaskPriority = input.priority ?? 'MEDIUM'
  const created: Task = {
    id: nextId++,
    title: trimmed,
    done: false,
    priority,
    createdAt: new Date().toISOString(),
    version: 0,
  }
  demoTasks.push(created)
  cachedDemoStats = null
  return buildExchange('POST', '/api/tasks', 201, input, okEnvelope(created), start)
}

export async function runDemoUpdate(id: number, input: UpdateTaskRequest): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 40))
  const url = `/api/tasks/${id}`
  if (input.title === undefined && input.done === undefined && input.priority === undefined) {
    return buildExchange(
      'PATCH',
      url,
      400,
      input,
      errorEnvelope('BAD_REQUEST', '请至少提供 title、done 或 priority 之一'),
      start,
    )
  }
  const index = demoTasks.findIndex(t => t.id === id)
  if (index === -1) {
    return buildExchange(
      'PATCH',
      url,
      404,
      input,
      errorEnvelope('NOT_FOUND', `任务 #${id} 不存在`),
      start,
    )
  }
  const current = demoTasks[index]
  if (input.version !== undefined && input.version !== current.version) {
    return buildExchange(
      'PATCH',
      url,
      409,
      input,
      errorEnvelope('CONFLICT', '数据已被其他请求修改，请刷新后重试'),
      start,
    )
  }
  let nextTitle = current.title
  if (input.title !== undefined) {
    const trimmed = input.title.trim()
    if (!trimmed || trimmed.length > 80) {
      return buildExchange(
        'PATCH',
        url,
        400,
        input,
        errorEnvelope('VALIDATION_ERROR', '标题必须为 1 到 80 个字符', {
          title: '标题必须为 1 到 80 个字符',
        }),
        start,
      )
    }
    nextTitle = trimmed
  }
  const updated: Task = {
    ...current,
    title: nextTitle,
    done: input.done ?? current.done,
    priority: input.priority ?? current.priority,
    version: current.version + 1,
  }
  demoTasks[index] = updated
  cachedDemoStats = null
  return buildExchange('PATCH', url, 200, input, okEnvelope(updated), start)
}

export async function runDemoDelete(id: number): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 35))
  const url = `/api/tasks/${id}`
  const index = demoTasks.findIndex(t => t.id === id)
  if (index === -1) {
    return buildExchange(
      'DELETE',
      url,
      404,
      null,
      errorEnvelope('NOT_FOUND', `任务 #${id} 不存在`),
      start,
    )
  }
  demoTasks.splice(index, 1)
  cachedDemoStats = null
  return buildExchange('DELETE', url, 204, null, null, start)
}

export async function runDemoAdminAudit(role: AuthRole): Promise<HttpExchange> {
  const start = performance.now()
  await new Promise(resolve => setTimeout(resolve, 35))
  const url = '/api/tasks/admin/audit'
  if (role === 'none') {
    return buildExchange(
      'GET',
      url,
      401,
      null,
      errorEnvelope(
        'UNAUTHORIZED',
        '缺少有效 Bearer Token，请先携带认证凭据（如 Authorization: Bearer demo-admin-token）',
      ),
      start,
    )
  }
  if (role === 'user') {
    return {
      ...buildExchange(
        'GET',
        url,
        403,
        null,
        errorEnvelope('FORBIDDEN', '当前令牌身份为 USER，无权访问管理员审计接口（需要 ADMIN 角色）'),
        start,
      ),
      requestHeaders: { Authorization: 'Bearer demo-user-token' },
    }
  }
  return {
    ...buildExchange(
      'GET',
      url,
      200,
      null,
      okEnvelope({
        operator: 'admin',
        role: 'ADMIN',
        totalTasks: demoTasks.length,
        checkedAt: new Date().toISOString(),
      }),
      start,
    ),
    requestHeaders: { Authorization: 'Bearer demo-admin-token' },
  }
}

const demoSubtasksByTaskId: Record<number, string[]> = {
  1: ['梳理宏任务 / 微任务队列', '对比 Tomcat 线程池模型'],
  2: ['定义前后端共享 Task 契约', '编写 computed 派生筛选'],
  3: ['验证 @Version 乐观锁回滚', '对比 N+1 与 JOIN FETCH 查询'],
}

export async function runDemoNPlusOne(mode: NPlusOneMode): Promise<HttpExchange> {
  const start = performance.now()
  const useFetchJoin = mode === 'fetch-join'
  await new Promise(resolve => setTimeout(resolve, useFetchJoin ? 16 : 24 + demoTasks.length * 12))

  const tasks: TaskWithSubtasks[] = demoTasks.map(t => ({
    id: t.id,
    title: t.title,
    priority: t.priority,
    subtasks: demoSubtasksByTaskId[t.id] ?? [],
  }))
  const sqlCount = useFetchJoin ? 1 : tasks.length + 1
  const summary = useFetchJoin
    ? `浏览器模拟推算：LEFT JOIN FETCH 一次性加载主表与子任务，预计执行 ${sqlCount} 条 SQL`
    : tasks.length === 0
      ? `浏览器模拟推算：当前无主任务，仅执行 1 次主查询 + 0 次子查询，预计共 ${sqlCount} 条 SQL`
      : `浏览器模拟推算：1 次主查询 + ${tasks.length} 次子查询（懒加载），预计共 ${sqlCount} 条 SQL`

  const report: NPlusOneReport = {
    mode: useFetchJoin ? 'fetch-join' : 'naive',
    taskCount: tasks.length,
    sqlCount,
    summary,
    tasks,
  }
  return {
    ...buildExchange('GET', `/api/tasks/n-plus-one?mode=${report.mode}`, 200, null, okEnvelope(report), start),
    sqlCount,
  }
}
