import type {
  CreateTaskRequest,
  HttpExchange,
  UpdateTaskRequest,
} from '@/types/task'
import {
  runDemoCreate,
  runDemoDelete,
  runDemoList,
  runDemoPage,
  runDemoUpdate,
} from './demoApi'

async function sendLiveRequest(
  method: HttpExchange['method'],
  url: string,
  body?: unknown,
): Promise<HttpExchange> {
  const start = performance.now()
  const response = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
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
  return {
    method,
    url,
    status: response.status,
    ok: response.ok,
    mode: 'live',
    requestId: response.headers.get('X-Request-Id') || 'local',
    durationMs: durationHeader ? Number(durationHeader) : Math.round(performance.now() - start),
    requestBody: body ?? null,
    responseBody,
  }
}

export const taskApi = {
  list(useDemo: boolean, done?: boolean, keyword?: string): Promise<HttpExchange> {
    if (useDemo) return runDemoList(done, keyword)
    const params = new URLSearchParams()
    if (done !== undefined) params.set('done', String(done))
    if (keyword?.trim()) params.set('keyword', keyword.trim())
    const qs = params.toString()
    const url = qs ? `/api/tasks?${qs}` : '/api/tasks'
    return sendLiveRequest('GET', url)
  },

  listPage(useDemo: boolean, done?: boolean, keyword?: string, page = 0, size = 3): Promise<HttpExchange> {
    if (useDemo) return runDemoPage(done, keyword, page, size)
    const params = new URLSearchParams({ page: String(page), size: String(size) })
    if (done !== undefined) params.set('done', String(done))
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
}
