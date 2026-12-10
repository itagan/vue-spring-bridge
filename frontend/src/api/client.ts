import type {
  AuthRole,
  CreateTaskRequest,
  HttpExchange,
  NPlusOneMode,
  TaskPriority,
  UpdateTaskRequest,
} from '@/types/task'
import {
  runDemoAdminAudit,
  runDemoCreate,
  runDemoDelete,
  runDemoList,
  runDemoNPlusOne,
  runDemoPage,
  runDemoStats,
  runDemoUpdate,
} from './demoApi'

async function sendLiveRequest(
  method: HttpExchange['method'],
  url: string,
  body?: unknown,
  extraHeaders?: Record<string, string>,
): Promise<HttpExchange> {
  const start = performance.now()
  const headers: Record<string, string> = { ...(extraHeaders ?? {}) }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch(url, {
    method,
    headers: Object.keys(headers).length ? headers : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal ? AbortSignal.timeout(8000) : undefined,
  })
  const text = await response.text()
  let responseBody: unknown = null
  if (text) {
    try {
      responseBody = JSON.parse(text)
    } catch {
      responseBody = text
    }
  }
  const durationHeader = response.headers.get('X-Duration-Ms')
  const cacheHeader = response.headers.get('X-Cache')
  const sqlCountHeader = response.headers.get('X-Sql-Count')
  return {
    method,
    url,
    status: response.status,
    ok: response.ok,
    mode: 'live',
    requestId: response.headers.get('X-Request-Id') || 'local',
    durationMs: durationHeader ? Number(durationHeader) : Math.round(performance.now() - start),
    cacheStatus: cacheHeader === 'HIT' || cacheHeader === 'MISS' ? cacheHeader : undefined,
    sqlCount: sqlCountHeader ? Number(sqlCountHeader) : undefined,
    requestHeaders: extraHeaders,
    requestBody: body ?? null,
    responseBody,
  }
}

export const taskApi = {
  list(useDemo: boolean, done?: boolean, keyword?: string, priority?: TaskPriority): Promise<HttpExchange> {
    if (useDemo) return runDemoList(done, keyword, priority)
    const params = new URLSearchParams()
    if (done !== undefined) params.set('done', String(done))
    if (priority !== undefined) params.set('priority', priority)
    if (keyword?.trim()) params.set('keyword', keyword.trim())
    const qs = params.toString()
    const url = qs ? `/api/tasks?${qs}` : '/api/tasks'
    return sendLiveRequest('GET', url)
  },

  stats(useDemo: boolean): Promise<HttpExchange> {
    if (useDemo) return runDemoStats()
    return sendLiveRequest('GET', '/api/tasks/stats')
  },

  listPage(useDemo: boolean, done?: boolean, keyword?: string, page = 0, size = 3, priority?: TaskPriority): Promise<HttpExchange> {
    if (useDemo) return runDemoPage(done, keyword, page, size, priority)
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (done !== undefined) params.set('done', String(done))
    if (priority !== undefined) params.set('priority', priority)
    if (keyword?.trim()) params.set('keyword', keyword.trim())
    return sendLiveRequest('GET', `/api/tasks/page?${params.toString()}`)
  },

  create(useDemo: boolean, input: CreateTaskRequest): Promise<HttpExchange> {
    if (useDemo) return runDemoCreate(input)
    return sendLiveRequest('POST', '/api/tasks', input)
  },

  update(useDemo: boolean, id: number, input: UpdateTaskRequest): Promise<HttpExchange> {
    if (useDemo) return runDemoUpdate(id, input)
    return sendLiveRequest('PATCH', `/api/tasks/${id}`, input)
  },

  remove(useDemo: boolean, id: number): Promise<HttpExchange> {
    if (useDemo) return runDemoDelete(id)
    return sendLiveRequest('DELETE', `/api/tasks/${id}`)
  },

  adminAudit(useDemo: boolean, role: AuthRole): Promise<HttpExchange> {
    if (useDemo) return runDemoAdminAudit(role)
    const headers: Record<string, string> | undefined =
      role === 'admin'
        ? { Authorization: 'Bearer demo-admin-token' }
        : role === 'user'
          ? { Authorization: 'Bearer demo-user-token' }
          : undefined
    return sendLiveRequest('GET', '/api/tasks/admin/audit', undefined, headers)
  },

  inspectNPlusOne(useDemo: boolean, mode: NPlusOneMode): Promise<HttpExchange> {
    if (useDemo) return runDemoNPlusOne(mode)
    return sendLiveRequest('GET', `/api/tasks/n-plus-one?mode=${encodeURIComponent(mode)}`)
  },
}
