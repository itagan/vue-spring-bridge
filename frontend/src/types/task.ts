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

export type AuthRole = 'none' | 'user' | 'admin'
export type NPlusOneMode = 'naive' | 'fetch-join'

export interface TaskWithSubtasks {
  id: number
  title: string
  priority: TaskPriority
  subtasks: string[]
}

export interface NPlusOneReport {
  mode: NPlusOneMode
  taskCount: number
  sqlCount: number
  summary: string
  tasks: TaskWithSubtasks[]
}

export interface HttpExchange {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  url: string
  status: number
  ok: boolean
  mode: 'live' | 'demo'
  requestId: string
  durationMs: number
  cacheStatus?: 'HIT' | 'MISS'
  sqlCount?: number
  requestHeaders?: Record<string, string>
  requestBody: unknown | null
  responseBody: unknown | null
}
