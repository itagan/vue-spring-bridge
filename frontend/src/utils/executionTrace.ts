import type { HttpExchange } from '@/types/task'

export interface ExecutionTrace {
  feSteps: string[]
  beSteps: string[]
  sql: string
}

export type StageFlowState = 'idle' | 'passed' | 'intercepted' | 'rollback' | 'skipped'

export interface PipelineFlowStatus {
  states: Record<string, StageFlowState>
  interceptedStageId?: string
  headline: string
}

const STAGE_ORDER = [
  'stage-store',
  'stage-http',
  'stage-filter',
  'stage-controller',
  'stage-service',
  'stage-jpa',
] as const

export function resolvePipelineFlow(ex: HttpExchange | null): PipelineFlowStatus {
  const states: Record<string, StageFlowState> = {}
  if (!ex) {
    for (const id of STAGE_ORDER) states[id] = 'idle'
    return { states, headline: '等待发送请求' }
  }

  if (ex.status === 401 || ex.status === 403) {
    states['stage-store'] = 'passed'
    states['stage-http'] = 'passed'
    states['stage-filter'] = 'intercepted'
    states['stage-controller'] = 'skipped'
    states['stage-service'] = 'skipped'
    states['stage-jpa'] = 'skipped'
    return {
      states,
      interceptedStageId: 'stage-filter',
      headline:
        ex.status === 401
          ? `${ex.method} ${ex.url} → HTTP 401 在 Servlet Filter 认证层被拦截（缺少/无效 Bearer Token，未触达 Controller）`
          : `${ex.method} ${ex.url} → HTTP 403 在 Servlet Filter 鉴权层被拦截（USER 身份无 ADMIN 权限，未触达 Controller）`,
    }
  }

  if (ex.status === 400) {
    states['stage-store'] = 'passed'
    states['stage-http'] = 'passed'
    states['stage-filter'] = 'passed'
    states['stage-controller'] = 'intercepted'
    states['stage-service'] = 'skipped'
    states['stage-jpa'] = 'skipped'
    return {
      states,
      interceptedStageId: 'stage-controller',
      headline: `${ex.method} ${ex.url} → HTTP 400 在 Controller 入参校验层被拦截（未触达 Service 与数据库）`,
    }
  }

  if (ex.status === 404 || ex.status === 409) {
    states['stage-store'] = 'passed'
    states['stage-http'] = 'passed'
    states['stage-filter'] = 'passed'
    states['stage-controller'] = 'passed'
    states['stage-service'] = 'intercepted'
    states['stage-jpa'] = 'rollback'
    return {
      states,
      interceptedStageId: 'stage-service',
      headline:
        ex.status === 409
          ? `${ex.method} ${ex.url} → HTTP 409 在 Service 事务层触发 @Version 乐观锁冲突回滚`
          : `${ex.method} ${ex.url} → HTTP 404 在 Service 层未查到目标记录并回滚返回`,
    }
  }

  for (const id of STAGE_ORDER) states[id] = 'passed'
  return {
    states,
    headline: `${ex.method} ${ex.url} → HTTP ${ex.status} 全链路 6 层贯通（耗时 ${ex.durationMs}ms）`,
  }
}

const actionByMethod: Record<HttpExchange['method'], string> = {
  GET: 'fetchTasks',
  POST: 'createTask',
  PATCH: 'updateTask',
  DELETE: 'deleteTask',
}

/**
 * Builds human-readable frontend and backend execution traces + equivalent SQL
 * for a given HTTP exchange so learners can inspect internal lifecycle steps.
 */
export function buildExecutionTrace(ex: HttpExchange): ExecutionTrace {
  const feSteps = [
    `1. Pinia Action (${actionByMethod[ex.method]}) 置 pending = true`,
    `2. client.ts 发起 ${ex.method} ${ex.url}${ex.mode === 'demo' ? '（浏览器模拟拦截）' : '（经 Vite Proxy 转发至 8080）'}`,
    ex.ok
      ? `3. 收到 HTTP ${ex.status}，解包 ApiResponse.data 并响应式更新 tasks 列表`
      : `3. 收到 HTTP ${ex.status}，提取 ApiResponse.error.message 展示错误提示`,
    '4. finally 块恢复 pending = false，解除按钮禁用',
  ]

  if (ex.status === 401 || ex.status === 403) {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter (@Order 最高优先) 注入 X-Request-Id 并开始计时',
        ex.status === 401
          ? '2. DemoAuthFilter 检查 Authorization 请求头，未发现有效 Bearer Token'
          : '2. DemoAuthFilter 解析出 Bearer demo-user-token（角色 USER），校验 ADMIN 权限失败',
        ex.status === 401
          ? '3. Filter 直接短路写回 HTTP 401 UNAUTHORIZED（认证失败，不调用 filterChain.doFilter）'
          : '3. Filter 直接短路写回 HTTP 403 FORBIDDEN（权限不足，不调用 filterChain.doFilter）',
        '4. 请求未进入 DispatcherServlet / TaskController / Service 层',
      ],
      sql: '-- 在 Servlet Filter 层短路拦截，未触达 Controller 与数据库',
    }
  }

  if (ex.status === 400) {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 生成 X-Request-Id 并开始计时',
        '2. Jackson 反序列化 JSON → CreateTaskRequest / UpdateTaskRequest',
        '3. @Valid 校验失败 → 直接进入 GlobalExceptionHandler.handleValidation',
        '4. 返回 HTTP 400 与 VALIDATION_ERROR（未进入 Service 与数据库）',
      ],
      sql: '-- 未触发数据库查询',
    }
  }

  if (ex.status === 404) {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 生成 X-Request-Id 并开始计时',
        '2. TaskController 路由匹配 → 调用 TaskService (@Transactional)',
        '3. JPA 查询目标 ID 不存在 → 抛出 ResourceNotFoundException',
        '4. 事务回滚 → GlobalExceptionHandler 返回 HTTP 404 NOT_FOUND',
      ],
      sql: 'SELECT t.id, t.title, t.done, t.priority, t.created_at, t.version FROM tasks t WHERE t.id = ?;',
    }
  }

  if (ex.status === 409) {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 生成 X-Request-Id 并开始计时',
        '2. @Transactional 提交时 @Version 校验失败（并发写冲突）',
        '3. GlobalExceptionHandler 捕获 ObjectOptimisticLockingFailureException',
        '4. 返回 HTTP 409 CONFLICT 提示刷新重试',
      ],
      sql: 'UPDATE tasks SET ..., version = version + 1 WHERE id = ? AND version = ?; -- 0 rows affected',
    }
  }

  if (ex.method === 'GET') {
    if (ex.url.includes('/n-plus-one')) {
      const isFetchJoin = ex.url.includes('mode=fetch-join')
      const isDemo = ex.mode === 'demo'
      const reportData = (ex.responseBody as { data?: { taskCount?: number; sqlCount?: number } } | null)?.data
      const sqlCount = ex.sqlCount ?? reportData?.sqlCount ?? 1
      const taskCount = reportData?.taskCount ?? Math.max(0, sqlCount - 1)
      if (isFetchJoin) {
        return {
          feSteps,
          beSteps: isDemo
            ? [
                '1. 浏览器模拟模式拦截 GET /api/tasks/n-plus-one?mode=fetch-join（未连接真实 Spring Boot）',
                '2. 模拟 TaskRepository.findAllWithSubtasks() 的 LEFT JOIN FETCH 关联抓取策略',
                `3. 按当前 ${taskCount} 条主任务推算等效 SQL 次数 = ${sqlCount}（模拟响应头 X-Sql-Count: ${sqlCount}）`,
              ]
            : [
                '1. RequestTraceFilter 注入 X-Request-Id',
                '2. TaskService.inspectNPlusOne 通过 SqlStatementCounter (Hibernate StatementInspector + ThreadLocal) 为本次请求开启独立 SQL 计数',
                '3. TaskRepository.findAllWithSubtasks() 执行单条 LEFT JOIN FETCH 一次性抓取主表与子任务',
                `4. SqlStatementCounter 实测 SQL 次数 = ${sqlCount}（finally 自动清理 ThreadLocal），写入响应头 X-Sql-Count: ${sqlCount}`,
              ],
          sql: 'SELECT DISTINCT t.*, s.*\nFROM tasks t\nLEFT JOIN task_subtasks s ON t.id = s.task_id\nORDER BY t.id ASC;\n-- 仅 1 条 SQL 完成全量关联加载（避免 N+1 往返）',
        }
      }
      const nCount = Math.max(0, sqlCount - 1)
      if (nCount === 0) {
        return {
          feSteps,
          beSteps: isDemo
            ? [
                '1. 浏览器模拟模式拦截 GET /api/tasks/n-plus-one?mode=naive（未连接真实 Spring Boot）',
                '2. 当前任务列表为空：仅执行 1 次主查询，未触发子任务懒加载（0 次子查询）',
                `3. 推算等效 SQL 次数 = ${sqlCount}（1 次主查询 + 0 次子查询，模拟响应头 X-Sql-Count: ${sqlCount}）`,
              ]
            : [
                '1. RequestTraceFilter 注入 X-Request-Id',
                '2. TaskService.inspectNPlusOne 通过 SqlStatementCounter (Hibernate StatementInspector + ThreadLocal) 为本次请求开启独立 SQL 计数',
                '3. repository.findAll() 查出 0 条主任务（1 次主查询），未遍历任何实体，因此触发 0 次子查询',
                `4. SqlStatementCounter 实测 SQL 次数 = ${sqlCount}（finally 自动清理 ThreadLocal），写入响应头 X-Sql-Count: ${sqlCount}`,
              ],
          sql: 'SELECT * FROM tasks ORDER BY id ASC;\n-- 当前任务列表为空：共 1 次主查询 + 0 次子查询（合计 1 条 SQL）',
        }
      }
      return {
        feSteps,
        beSteps: isDemo
          ? [
              '1. 浏览器模拟模式拦截 GET /api/tasks/n-plus-one?mode=naive（未连接真实 Spring Boot）',
              `2. 模拟 repository.findAll() 查出 ${nCount} 条主任务（1 次主查询），遍历 subtasks 时逐条触发 @OneToMany(LAZY) 懒加载（+${nCount} 次子查询）`,
              `3. 按 1 + N 推算等效 SQL 次数 = ${sqlCount}（模拟响应头 X-Sql-Count: ${sqlCount}）`,
            ]
          : [
              '1. RequestTraceFilter 注入 X-Request-Id',
              '2. TaskService.inspectNPlusOne 通过 SqlStatementCounter (Hibernate StatementInspector + ThreadLocal) 为本次请求开启独立 SQL 计数',
              `3. repository.findAll() 先查出 ${nCount} 条主任务（1 次主查询），遍历 t.getSubtasks() 时逐条触发 @OneToMany(LAZY) 懒加载（+${nCount} 次子查询）`,
              `4. SqlStatementCounter 实测 SQL 次数 = ${sqlCount}（finally 自动清理 ThreadLocal），写入响应头 X-Sql-Count: ${sqlCount}`,
            ],
        sql:
          nCount === 1
            ? `SELECT * FROM tasks ORDER BY id ASC;\n-- 随后循环内访问该任务的 subtasks 额外发出 1 次子查询：\nSELECT * FROM task_subtasks WHERE task_id = 1;\n-- 合计 1 + 1 = ${sqlCount} 条 SQL`
            : `SELECT * FROM tasks ORDER BY id ASC;\n-- 随后循环内每访问 1 条任务的 subtasks 都会额外发 1 条 SQL（共 +${nCount} 次子查询）：\nSELECT * FROM task_subtasks WHERE task_id = 1;\nSELECT * FROM task_subtasks WHERE task_id = 2;\n... -- 合计 1 + ${nCount} = ${sqlCount} 条 SQL`,
      }
    }
    if (ex.url.includes('/admin/audit')) {
      return {
        feSteps,
        beSteps: [
          '1. RequestTraceFilter 注入 X-Request-Id',
          '2. DemoAuthFilter 验签通过（Authorization: Bearer demo-admin-token → 角色 ADMIN）并放行',
          '3. TaskController.adminAudit 读取 authUser/authRole 并汇总当前任务总数',
          '4. 返回 HTTP 200 ApiResponse 审计快照',
        ],
        sql: 'SELECT COUNT(*) FROM tasks; -- 经 Filter 鉴权放行后进入 Controller / Service',
      }
    }
    if (ex.url.includes('/stats')) {
      if (ex.cacheStatus === 'HIT') {
        return {
          feSteps,
          beSteps: [
            '1. RequestTraceFilter 注入 X-Request-Id',
            '2. TaskController.stats 检查 taskStats 缓存已存在，写入响应头 X-Cache: HIT',
            '3. Spring AOP @Cacheable("taskStats") 直接返回内存缓存，跳过 Service 方法体与数据库查询',
            '4. 返回 HTTP 200 ApiResponse 统计快照（显著降低 DB 压力）',
          ],
          sql: '-- @Cacheable 命中内存缓存（X-Cache: HIT），未执行 SQL 查询\n-- 写操作（POST/PATCH/DELETE）触发 @CacheEvict 自动清空缓存',
        }
      }
      return {
        feSteps,
        beSteps: [
          '1. RequestTraceFilter 注入 X-Request-Id',
          '2. TaskController.stats 检查缓存未命中，写入响应头 X-Cache: MISS',
          '3. TaskService.stats (@Cacheable + @Transactional(readOnly = true)) 执行聚合查询并写入 taskStats 缓存',
          '4. 封装不可变 record TaskStatsResponse 并返回 HTTP 200 ApiResponse',
        ],
        sql: 'SELECT COUNT(*) FROM tasks WHERE done = ?;\nSELECT priority, COUNT(*) FROM tasks GROUP BY priority;\n-- 结果已写入 Spring Cache (taskStats)，再次点击统计将触发 X-Cache: HIT',
      }
    }
    const isPaged = ex.url.includes('/page')
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 注入 X-Request-Id',
        isPaged
          ? '2. TaskController.listPage → PageRequest.of(page, size, Sort.by("id"))'
          : '2. TaskController.list → TaskService.list (@Transactional(readOnly = true))',
        isPaged
          ? '3. JPA 执行分页查询与 COUNT(*) → 封装 PageResponse<TaskResponse>'
          : '3. TaskRepository 查询 H2 内存表并映射为 List<TaskResponse>',
        '4. 返回 HTTP 200 ApiResponse.ok(data) 与 X-Duration-Ms',
      ],
      sql: isPaged
        ? 'SELECT * FROM tasks ORDER BY id ASC LIMIT ? OFFSET ?;\nSELECT COUNT(*) FROM tasks;'
        : ex.url.includes('keyword=')
          ? 'SELECT * FROM tasks WHERE LOWER(title) LIKE LOWER(?) ORDER BY id ASC;'
          : ex.url.includes('done=')
            ? 'SELECT * FROM tasks WHERE done = ? ORDER BY id ASC;'
            : 'SELECT * FROM tasks ORDER BY id ASC;',
    }
  }

  if (ex.method === 'POST') {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 注入 X-Request-Id',
        '2. @Valid 校验 CreateTaskRequest 通过 → TaskService.create (@Transactional)',
        '3. Titles.cleanTitle() 去空白 → repository.save(entity) 持久化到 H2',
        '4. 事务提交 → 返回 HTTP 201 CREATED 与新建 TaskResponse (version=0)',
      ],
      sql: 'INSERT INTO tasks (title, done, priority, created_at, version) VALUES (?, false, ?, ?, 0);',
    }
  }

  if (ex.method === 'PATCH') {
    return {
      feSteps,
      beSteps: [
        '1. RequestTraceFilter 注入 X-Request-Id',
        '2. TaskService.update (@Transactional) 按 ID 查出实体并仅更新非空字段',
        '3. 事务提交时 Hibernate Dirty Checking 校验 @Version 并触发 UPDATE',
        '4. 返回 HTTP 200 ApiResponse.ok(updated)',
      ],
      sql: 'SELECT * FROM tasks WHERE id = ?;\nUPDATE tasks SET title = ?, done = ?, priority = ?, version = version + 1 WHERE id = ? AND version = ?;',
    }
  }

  return {
    feSteps,
    beSteps: [
      '1. RequestTraceFilter 注入 X-Request-Id',
      '2. TaskService.delete (@Transactional) 确认记录存在后执行删除',
      '3. 返回 HTTP 204 NO_CONTENT（无响应体）',
    ],
    sql: 'DELETE FROM tasks WHERE id = ?;',
  }
}

/**
 * Generates an equivalent copy-pasteable curl command for any recorded HttpExchange.
 */
export function buildCurlCommand(ex: HttpExchange, baseUrl = 'http://localhost:8080'): string {
  const parts: string[] = [`curl -i -X ${ex.method} "${baseUrl}${ex.url}"`]
  if (ex.requestHeaders) {
    for (const [k, v] of Object.entries(ex.requestHeaders)) {
      parts.push(`-H "${k}: ${v}"`)
    }
  }
  if (ex.requestBody !== null && ex.requestBody !== undefined) {
    parts.push('-H "Content-Type: application/json"')
    const payload = JSON.stringify(ex.requestBody).replace(/'/g, "'\\''")
    parts.push(`-d '${payload}'`)
  }
  return parts.join(' \\\n  ')
}
