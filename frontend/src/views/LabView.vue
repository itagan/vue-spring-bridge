<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { findProjectFile, pipelineStages } from '@/data/projectFiles'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import type { HttpExchange, Task, TaskPriority } from '@/types/task'
import { buildExecutionTrace } from '@/utils/executionTrace'
import CodeBlock from '@/components/CodeBlock.vue'
import FlowPipeline from '@/components/FlowPipeline.vue'

const store = useTaskStore()
const learning = useLearningStore()
const activeStageId = ref(pipelineStages[0].id)
const newTitle = ref('验证前后端全栈链路')
const newPriority = ref<TaskPriority>('HIGH')

// Inline PATCH edit state
const editingId = ref<number | null>(null)
const editTitle = ref('')
const editPriority = ref<TaskPriority>('MEDIUM')
const inspectedExchange = ref<HttpExchange | null>(null)

const activeStage = computed(
  () => pipelineStages.find(s => s.id === activeStageId.value) ?? pipelineStages[0],
)
const stageFile = computed(() => findProjectFile(activeStage.value.fileId))
const shownExchange = computed(() => inspectedExchange.value ?? store.lastExchange)

onMounted(() => {
  if (!store.tasks.length) {
    store.fetchTasks()
  }
})

async function handleCreate() {
  inspectedExchange.value = null
  await store.createTask({ title: newTitle.value, priority: newPriority.value })
}

async function handleTrigger400() {
  inspectedExchange.value = null
  await store.createTask({ title: '   ', priority: 'MEDIUM' })
}

async function handleTriggerInvalidEnum() {
  inspectedExchange.value = null
  await store.createTask({ title: '测试非法枚举', priority: 'URGENT' as TaskPriority })
}

async function handleTrigger404() {
  inspectedExchange.value = null
  await store.deleteTask(9999)
}

function startEdit(task: Task) {
  editingId.value = task.id
  editTitle.value = task.title
  editPriority.value = task.priority
}

async function saveEdit(id: number) {
  inspectedExchange.value = null
  await store.updateTask(id, { title: editTitle.value, priority: editPriority.value })
  if (!store.error) {
    editingId.value = null
  }
}

function formatJson(value: unknown): string {
  if (value === null || value === undefined) return '无正文'
  return JSON.stringify(value, null, 2)
}

const executionTrace = computed(() =>
  shownExchange.value ? buildExecutionTrace(shownExchange.value) : null,
)
</script>

<template>
  <div style="display: grid; gap: 1.25rem;">
    <section class="card" aria-label="全栈请求链路">
      <div class="section-header">
        <div>
          <h2>业务链路实验室</h2>
          <p>点击下方任意环节查看对应层源码，并在控制台发送真实请求（或切换浏览器模拟模式）。</p>
        </div>
        <div class="pill-group" role="group" aria-label="运行模式">
          <button
            type="button"
            :disabled="store.isPagesBuild"
            :aria-pressed="!store.useDemo"
            @click="store.setDemoMode(false); inspectedExchange = null; store.fetchTasks()"
          >
            真实 Spring Boot (8080)
          </button>
          <button
            type="button"
            :aria-pressed="store.useDemo"
            @click="store.setDemoMode(true); inspectedExchange = null; store.fetchTasks()"
          >
            浏览器模拟模式
          </button>
        </div>
      </div>

      <FlowPipeline
        :stages="pipelineStages"
        :active-stage-id="activeStageId"
        @select="activeStageId = $event.id"
      />

      <div class="callout-note">
        <div>
          <strong>{{ activeStage.label }}（{{ activeStage.tech }}）：</strong>
          {{ activeStage.summary }}
        </div>
        <div style="margin-top: 0.45rem; font-size: 0.9rem; color: var(--muted);">
          <strong>阶段指引：</strong>
          <span v-if="learning.stageFilter === 'L1'">
            <span class="stage-badge stage-L1">L1 入门</span> 先点击「新增任务 (POST)」与「刷新列表 (GET)」，观察请求/响应 JSON 与状态码 201 / 200。
          </span>
          <span v-else-if="learning.stageFilter === 'L2'">
            <span class="stage-badge stage-L2">L2 进阶</span> 尝试行内「编辑 (PATCH)」修改标题或优先级，并点击「触发 400 / 404」观察 <code>@RestControllerAdvice</code> 的错误信封。
          </span>
          <span v-else-if="learning.stageFilter === 'L3'">
            <span class="stage-badge stage-L3">L3 实战</span> 对比连续请求的 <code>X-Request-Id</code> 与 <code>X-Duration-Ms</code>，并在上方链路图查看 Filter → Service <code>@Transactional</code> → JPA 源码。
          </span>
          <span v-else>
            可先从 L1（POST/GET 联调）→ L2（PATCH 局部更新与 400/404 异常）→ L3（Trace 耗时与事务链路）逐步体验。
          </span>
        </div>
      </div>

      <div style="margin-top: 0.75rem;">
        <CodeBlock
          :source="stageFile.source"
          :language="stageFile.language"
          :title="stageFile.path"
          :active-line="activeStage.highlightLine"
        />
      </div>
    </section>

    <section class="card" aria-label="实时请求控制台">
      <div class="section-header">
        <div>
          <h3>Task API 交互台（{{ store.useDemo ? '浏览器模拟' : '真实后端 /api/tasks' }}）</h3>
          <p>支持完整 CRUD、行内 PATCH 局部更新、故意触发 400/404 与历史报文回看。</p>
        </div>
        <div class="pill-group">
          <button type="button" :disabled="store.pending" @click="inspectedExchange = null; store.fetchTasks()">
            刷新列表 (GET)
          </button>
          <button type="button" :disabled="store.pending" @click="handleTrigger400">
            触发 400 校验失败
          </button>
          <button type="button" :disabled="store.pending" @click="handleTriggerInvalidEnum">
            触发 400 枚举错误
          </button>
          <button type="button" :disabled="store.pending" @click="handleTrigger404">
            触发 404 不存在
          </button>
        </div>
      </div>

      <form class="task-form" style="margin-bottom: 1rem;" @submit.prevent="handleCreate">
        <label class="title-field">
          <span>新任务标题</span>
          <input v-model="newTitle" maxlength="80" placeholder="输入任务标题" :disabled="store.pending">
        </label>
        <label>
          优先级
          <select v-model="newPriority" :disabled="store.pending">
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
        </label>
        <button type="submit" class="primary" :disabled="store.pending">
          {{ store.pending ? '请求中…' : '新增任务 (POST)' }}
        </button>
      </form>

      <div class="pill-group" style="margin-bottom: 0.75rem; justify-content: space-between;">
        <div class="pill-group">
          <span>筛选：</span>
          <button
            type="button"
            :aria-pressed="store.filter === 'all'"
            @click="store.filter = 'all'; inspectedExchange = null; store.fetchTasks()"
          >
            全部
          </button>
          <button
            type="button"
            :aria-pressed="store.filter === 'open'"
            @click="store.filter = 'open'; inspectedExchange = null; store.fetchTasks()"
          >
            待完成
          </button>
          <button
            type="button"
            :aria-pressed="store.filter === 'done'"
            @click="store.filter = 'done'; inspectedExchange = null; store.fetchTasks()"
          >
            已完成
          </button>
        </div>
        <form class="pill-group" @submit.prevent="inspectedExchange = null; store.page = 0; store.fetchTasks()">
          <input
            v-model="store.keyword"
            type="search"
            placeholder="关键词搜索 (?keyword=)"
            aria-label="按标题关键词搜索任务"
            :disabled="store.pending"
          >
          <button type="submit" :disabled="store.pending">搜索 (GET)</button>
          <button
            type="button"
            :aria-pressed="store.pagedMode"
            :disabled="store.pending"
            @click="store.pagedMode = !store.pagedMode; store.page = 0; inspectedExchange = null; store.fetchTasks()"
          >
            {{ store.pagedMode ? '✓ 分页模式 (每页 3 条)' : '开启分页 (Pageable)' }}
          </button>
        </form>
      </div>

      <p v-if="store.error" role="alert" class="callout-error">{{ store.error }}</p>

      <ul v-if="store.filteredTasks.length" class="task-list">
        <li v-for="task in store.filteredTasks" :key="task.id" class="task-row">
          <template v-if="editingId === task.id">
            <form class="task-form" style="flex: 1;" @submit.prevent="saveEdit(task.id)">
              <span class="task-id">#{{ task.id }}</span>
              <input v-model="editTitle" maxlength="80" aria-label="编辑标题" style="flex: 1; min-width: 14rem;" :disabled="store.pending">
              <select v-model="editPriority" aria-label="编辑优先级" :disabled="store.pending">
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LOW">LOW</option>
              </select>
              <button type="submit" class="primary" :disabled="store.pending">保存 (PATCH)</button>
              <button type="button" :disabled="store.pending" @click="editingId = null">取消</button>
            </form>
          </template>
          <template v-else>
            <div class="task-info">
              <span class="task-id">#{{ task.id }}</span>
              <span class="task-priority">{{ task.priority }}</span>
              <span :class="{ 'task-done': task.done }">{{ task.title }}</span>
            </div>
            <div class="pill-group">
              <button type="button" :disabled="store.pending" @click="startEdit(task)">
                编辑 (PATCH)
              </button>
              <button
                type="button"
                :disabled="store.pending"
                @click="inspectedExchange = null; store.updateTask(task.id, { done: !task.done })"
              >
                {{ task.done ? '标为待完成' : '标为已完成' }}
              </button>
              <button
                type="button"
                :disabled="store.pending"
                @click="inspectedExchange = null; store.deleteTask(task.id)"
              >
                删除 (DELETE)
              </button>
            </div>
          </template>
        </li>
      </ul>
      <p v-else class="callout-note">当前筛选条件下暂无任务。</p>

      <div v-if="store.pagedMode" class="pill-group" style="margin-top: 0.75rem; justify-content: flex-end;">
        <span style="font-size: 0.85rem; color: var(--muted);">
          共 {{ store.totalElements }} 条 · 第 {{ store.page + 1 }} / {{ store.totalPages }} 页
        </span>
        <button
          type="button"
          :disabled="store.pending || store.page <= 0"
          @click="store.page--; inspectedExchange = null; store.fetchTasks()"
        >
          上一页
        </button>
        <button
          type="button"
          :disabled="store.pending || store.page + 1 >= store.totalPages"
          @click="store.page++; inspectedExchange = null; store.fetchTasks()"
        >
          下一页
        </button>
      </div>

      <div v-if="store.history.length" style="margin-top: 1.1rem;">
        <div class="sidebar-group-title" style="margin-top: 0;">最近请求历史（点击可回看报文）</div>
        <div class="pill-group">
          <button
            v-for="(item, idx) in store.history"
            :key="item.requestId + '-' + idx"
            type="button"
            :aria-pressed="shownExchange === item"
            @click="inspectedExchange = item"
          >
            {{ item.method }} {{ item.url }} · {{ item.status }} ({{ item.durationMs }}ms)
          </button>
        </div>
      </div>

      <div v-if="shownExchange" class="dual-grid" style="margin-top: 1rem;">
        <div class="dual-col">
          <span class="side-badge">
            请求报文 · {{ shownExchange.method }} {{ shownExchange.url }}
          </span>
          <CodeBlock
            :source="formatJson(shownExchange.requestBody)"
            language="json"
            title="Request JSON"
          />
        </div>
        <div class="dual-col">
          <span class="side-badge">
            响应报文 · HTTP {{ shownExchange.status }} · X-Request-Id: {{ shownExchange.requestId }} · {{ shownExchange.durationMs }}ms
          </span>
          <CodeBlock
            :source="formatJson(shownExchange.responseBody)"
            language="json"
            title="Response JSON (ApiResponse)"
          />
        </div>
      </div>

      <div v-if="executionTrace" class="dual-grid" style="margin-top: 1rem;">
        <div class="callout-note" style="margin-top: 0;">
          <strong>前端执行轨迹（Vue + Pinia）</strong>
          <ul class="trace-list">
            <li v-for="step in executionTrace.feSteps" :key="step">{{ step }}</li>
          </ul>
        </div>
        <div class="callout-note" style="margin-top: 0;">
          <strong>后端执行轨迹（Spring + JPA）</strong>
          <ul class="trace-list">
            <li v-for="step in executionTrace.beSteps" :key="step">{{ step }}</li>
          </ul>
          <pre class="sql-preview"><code>{{ executionTrace.sql }}</code></pre>
        </div>
      </div>

      <details class="callout-note" style="margin-top: 1.25rem;">
        <summary style="cursor: pointer; font-weight: 600;">
          全栈实战挑战（{{ learning.isVueFirst ? '前端 → 后端练习' : '后端 → 前端练习' }}）
        </summary>
        <p v-if="learning.isVueFirst" style="margin: 0.5rem 0 0;">
          试着为任务新增一个 <code>dueDate</code>（截止日期）字段：从前端 <code>types/task.ts</code> 与表单出发，一路追踪到后端 <code>TaskDto.java</code>、<code>TaskEntity.java</code> 和 <code>TaskService.java</code>，观察 <code>@Valid</code> 与 H2 表结构如何联动。
        </p>
        <p v-else style="margin: 0.5rem 0 0;">
          试着在前端 Pinia Store（<code>useTaskStore.ts</code>）中新增一个派生统计 <code>highPriorityCount</code>，并在本页顶部展示高优先级未完成任务数，体会 Vue <code>computed</code> 与 Java Stream 过滤的差异。
        </p>
      </details>

      <details class="callout-note" style="margin-top: 0.75rem;">
        <summary style="cursor: pointer; font-weight: 600;">
          联调常见报错排障指南（CORS / 400 / 404 / 409 / 500）
        </summary>
        <table class="compare-table" style="margin-top: 0.65rem;">
          <thead>
            <tr>
              <th>现象 / 状态码</th>
              <th>常见原因</th>
              <th>排查定位与修复建议</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="col-nowrap"><strong>CORS 跨域拦截</strong></td>
              <td>前端直接请求 <code>http://localhost:8080</code> 而未走 Vite 代理</td>
              <td>前端请求路径保持相对路径 <code>/api/...</code>，并在 <code>vite.config.ts</code> 配置 <code>server.proxy</code>。</td>
            </tr>
            <tr>
              <td class="col-nowrap"><strong>400 VALIDATION_ERROR</strong></td>
              <td>字段为空白或超长，触发了 DTO 上的 <code>@NotBlank</code> / <code>@Size</code></td>
              <td>核对请求 JSON 与 <code>fieldErrors</code>；前端加表单校验，后端保留 <code>@Valid</code> 兜底。</td>
            </tr>
            <tr>
              <td class="col-nowrap"><strong>400 INVALID_JSON</strong></td>
              <td>枚举值拼写错误（如 <code>URGENT</code>）或类型不匹配（字符串传给布尔）</td>
              <td>检查前端 TS 联合类型是否与后端 Java <code>enum</code>（<code>LOW/MEDIUM/HIGH</code>）一致。</td>
            </tr>
            <tr>
              <td class="col-nowrap"><strong>404 NOT_FOUND</strong></td>
              <td>URL 路径写错、后端未加 <code>/api</code> 前缀，或目标 ID 已被删除</td>
              <td>先看 Network 请求 URL 是否命中 <code>@RequestMapping</code>，再确认数据库是否存在该记录。</td>
            </tr>
            <tr>
              <td class="col-nowrap"><strong>409 CONFLICT</strong></td>
              <td>两个请求并发修改同一条数据，触发 JPA <code>@Version</code> 乐观锁</td>
              <td>引导用户重新拉取最新列表与 <code>version</code> 后重试。</td>
            </tr>
            <tr>
              <td class="col-nowrap"><strong>500 服务器异常</strong></td>
              <td>空指针（NPE）或在事务外读取 JPA 懒加载关联</td>
              <td>查看后端控制台堆栈；确保 Service 方法标注 <code>@Transactional</code> 且返回 DTO 而非 Entity。</td>
            </tr>
          </tbody>
        </table>
      </details>
    </section>
  </div>
</template>

<style scoped>
.task-form {
  display: flex;
  gap: 0.65rem;
  align-items: center;
  flex-wrap: wrap;
}

.title-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 18rem;
}

.title-field input {
  flex: 1;
  min-width: 12rem;
}

.trace-list {
  list-style: none;
  margin: 0.45rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
  font-size: 0.88rem;
}

.sql-preview {
  margin: 0.6rem 0 0;
  padding: 0.55rem 0.75rem;
  border-radius: 8px;
  background: var(--code-bg);
  color: var(--code-ink);
  border: 1px solid var(--code-border);
  font: 0.8rem/1.5 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow-x: auto;
}

.task-list {
  list-style: none;
  margin: 0.75rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.5rem;
}

.task-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.task-info {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.task-id {
  font-family: ui-monospace, monospace;
  font-size: 0.82rem;
  color: var(--muted);
}

.task-priority {
  font-size: 0.74rem;
  font-weight: 700;
  padding: 0.12rem 0.45rem;
  border-radius: 6px;
  background: var(--green-soft);
  color: var(--green);
}

.task-done {
  text-decoration: line-through;
  color: var(--muted);
}
</style>
