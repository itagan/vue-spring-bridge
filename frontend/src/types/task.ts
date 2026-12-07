export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface Task {
  id: number
  title: string
  done: boolean
  priority: TaskPriority
  createdAt: string
  version: number
}

export interface CreateTaskRequest {
  title: string
  priority?: TaskPriority
}

export interface UpdateTaskRequest {
  title?: string
  done?: boolean
  priority?: TaskPriority
  version?: number
}

export interface ApiError {
  code: string
  message: string
  fieldErrors: Record<string, string>
}

export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: ApiError | null
  timestamp: string
}

export interface PageResponse<T> {
  items: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface TaskStats {
  total: number
  doneCount: number
  openCount: number
  byPriority: Record<TaskPriority, number>
}

export interface HttpExchange {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  url: string
  status: number
  ok: boolean
  mode: 'live' | 'demo'
  requestId: string
  durationMs: number
  requestBody: unknown | null
  responseBody: unknown | null
}
