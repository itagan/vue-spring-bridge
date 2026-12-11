<script setup lang="ts">
import { ref } from 'vue'
import { useTaskStore } from '@/stores/useTaskStore'
import type { Task, TaskPriority } from '@/types/task'

const emit = defineEmits<{
  clearInspected: []
}>()

const store = useTaskStore()
const newTitle = ref('验证前后端全栈链路')
const newPriority = ref<TaskPriority>('HIGH')
const editingId = ref<number | null>(null)
const editTitle = ref('')
const editPriority = ref<TaskPriority>('MEDIUM')

async function handleCreate() {
  emit('clearInspected')
  await store.createTask({ title: newTitle.value, priority: newPriority.value })
}

async function handleTrigger400() {
  emit('clearInspected')
  await store.createTask({ title: '   ', priority: 'MEDIUM' })
}

async function handleTriggerInvalidEnum() {
  emit('clearInspected')
  await store.createTask({ title: '测试非法枚举', priority: 'URGENT' as TaskPriority })
}

async function handleTrigger404() {
  emit('clearInspected')
  await store.deleteTask(9999)
}

async function handleTrigger409() {
  emit('clearInspected')
  if (!store.tasks.length) {
    await store.fetchTasks()
  }
  const target = store.tasks[0]
  if (!target) return
  await store.updateTask(target.id, { done: !target.done, version: -1 })
}

async function handleAuthDrill(role: 'none' | 'user' | 'admin') {
  emit('clearInspected')
  await store.checkAdminAudit(role)
}

async function handleNPlusOne(mode: 'naive' | 'fetch-join') {
  emit('clearInspected')
  await store.inspectNPlusOne(mode)
}

function setStatusFilter(next: 'all' | 'open' | 'done') {
  if (store.pending) return
  store.filter = next
  store.page = 0
  emit('clearInspected')
  store.fetchTasks()
}

function startEdit(task: Task) {
  editingId.value = task.id
  editTitle.value = task.title
  editPriority.value = task.priority
}

async function saveEdit(id: number) {
  emit('clearInspected')
  const saved = await store.updateTask(id, { title: editTitle.value, priority: editPriority.value })
  if (saved) {
    editingId.value = null
  }
}
</script>

<template>
  <div>
    <div class="section-header">
      <div>
        <h3>Task API 交互台（{{ store.useDemo ? '浏览器模拟' : '真实后端 /api/tasks' }}）</h3>
        <p>支持完整 CRUD、行内 PATCH、Pageable 分页，以及 401/403 Filter 鉴权与 400/404/409 异常触发。</p>
      </div>
      <div class="pill-group">
        <button type="button" :disabled="store.pending" @click="emit('clearInspected'); store.fetchTasks()">
          刷新列表 (GET)
        </button>
        <button type="button" :disabled="store.pending" @click="emit('clearInspected'); store.fetchStats()">
          统计聚合 (GET /stats)
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleTrigger400">
          400 校验失败
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleTriggerInvalidEnum">
          400 枚举错误
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleTrigger404">
          404 不存在
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleTrigger409">
          409 并发冲突
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleAuthDrill('none')">
          401 无 Token
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleAuthDrill('user')">
          403 USER 越权
        </button>
        <button type="button" :disabled="store.pending" @click="handleAuthDrill('admin')">
          200 ADMIN 放行
        </button>
        <button type="button" class="btn-warn" :disabled="store.pending" @click="handleNPlusOne('naive')">
          🐢 N+1 懒加载
        </button>
        <button type="button" :disabled="store.pending" @click="handleNPlusOne('fetch-join')">
          ⚡ JOIN FETCH 优化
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
          :disabled="store.pending"
          :aria-pressed="store.filter === 'all'"
          @click="setStatusFilter('all')"
        >
          全部
        </button>
        <button
          type="button"
          :disabled="store.pending"
          :aria-pressed="store.filter === 'open'"
          @click="setStatusFilter('open')"
        >
          待完成
        </button>
        <button
          type="button"
          :disabled="store.pending"
          :aria-pressed="store.filter === 'done'"
          @click="setStatusFilter('done')"
        >
          已完成
        </button>
        <select
          v-model="store.priorityFilter"
          aria-label="按枚举优先级筛选"
          :disabled="store.pending"
          @change="store.page = 0; emit('clearInspected'); store.fetchTasks()"
        >
          <option value="ALL">全部优先级</option>
          <option value="HIGH">仅 HIGH</option>
          <option value="MEDIUM">仅 MEDIUM</option>
          <option value="LOW">仅 LOW</option>
        </select>
      </div>
      <form class="pill-group search-form" @submit.prevent="emit('clearInspected'); store.page = 0; store.fetchTasks()">
        <input
          v-model="store.keyword"
          type="search"
          placeholder="关键词搜索 (?keyword=)"
          aria-label="按标题关键词搜索任务"
          class="search-input"
          :disabled="store.pending"
        >
        <button type="submit" :disabled="store.pending">搜索 (GET)</button>
        <button
          type="button"
          :aria-pressed="store.pagedMode"
          :disabled="store.pending"
          @click="store.pagedMode = !store.pagedMode; store.page = 0; emit('clearInspected'); store.fetchTasks()"
        >
          {{ store.pagedMode ? '✓ 分页模式 (每页 3 条)' : '开启分页 (Pageable)' }}
        </button>
      </form>
    </div>

    <div v-if="store.stats" class="callout-note" style="margin-top: 0; margin-bottom: 0.8rem; display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <strong>📊 后端聚合统计 (TaskStatsResponse)：</strong>
      <span>总计 <strong>{{ store.stats.total }}</strong></span>
      <span>已完成 <strong>{{ store.stats.doneCount }}</strong></span>
      <span>待完成 <strong>{{ store.stats.openCount }}</strong></span>
      <span>HIGH <strong>{{ store.stats.byPriority.HIGH ?? 0 }}</strong></span>
      <span>MEDIUM <strong>{{ store.stats.byPriority.MEDIUM ?? 0 }}</strong></span>
      <span>LOW <strong>{{ store.stats.byPriority.LOW ?? 0 }}</strong></span>
    </div>

    <div v-if="store.nPlusOneReport" class="callout-note" style="margin-top: 0; margin-bottom: 0.8rem;">
      <div style="display: flex; gap: 0.85rem; flex-wrap: wrap; align-items: center;">
        <strong>{{ store.nPlusOneReport.mode === 'fetch-join' ? '⚡ JOIN FETCH 关联查询报告' : '🐢 JPA N+1 查询诊断报告' }}</strong>
        <span>主任务数 <strong>{{ store.nPlusOneReport.taskCount }}</strong></span>
        <span>{{ store.nPlusOneReportMode === 'demo' ? '推算 SQL 次数（浏览器模拟）' : '实测 SQL 次数（后端统计）' }} <strong :style="{ color: store.nPlusOneReport.mode === 'fetch-join' ? 'var(--green)' : '#c2410c' }">{{ store.nPlusOneReport.sqlCount }} 条</strong></span>
        <span style="color: var(--muted); font-size: 0.86rem;">{{ store.nPlusOneReport.summary }}</span>
      </div>
      <div v-if="store.nPlusOneReport.tasks.length" style="margin-top: 0.45rem; display: flex; gap: 0.65rem; flex-wrap: wrap; font-size: 0.84rem;">
        <span v-for="item in store.nPlusOneReport.tasks" :key="item.id" style="padding: 0.2rem 0.5rem; border-radius: 6px; border: 1px solid var(--line); background: var(--surface);">
          #{{ item.id }} {{ item.title }}（{{ item.subtasks.length }} 个子任务）
        </span>
      </div>
    </div>

    <p v-if="store.error" role="alert" class="callout-error">{{ store.error }}</p>

    <ul v-if="store.filteredTasks.length" class="task-list">
      <li v-for="task in store.filteredTasks" :key="task.id" class="task-row">
        <template v-if="editingId === task.id">
          <form class="task-form" style="flex: 1; min-width: 0;" @submit.prevent="saveEdit(task.id)">
            <span class="task-id">#{{ task.id }} · v{{ task.version }}</span>
            <input v-model="editTitle" maxlength="80" aria-label="编辑标题" class="edit-title-input" :disabled="store.pending">
            <select v-model="editPriority" aria-label="编辑优先级" :disabled="store.pending">
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <button type="submit" class="primary" :disabled="store.pending">保存 (PATCH)</button>
            <button type="button" class="btn-ghost" :disabled="store.pending" @click="editingId = null">取消</button>
          </form>
        </template>
        <template v-else>
          <div class="task-info">
            <span class="task-id">#{{ task.id }} · v{{ task.version }}</span>
            <span class="task-priority">{{ task.priority }}</span>
            <span :class="{ 'task-done': task.done }">{{ task.title }}</span>
          </div>
          <div class="pill-group">
            <button type="button" class="btn-ghost" :disabled="store.pending" @click="startEdit(task)">
              编辑 (PATCH)
            </button>
            <button
              type="button"
              :disabled="store.pending"
              @click="emit('clearInspected'); store.updateTask(task.id, { done: !task.done })"
            >
              {{ task.done ? '标为待完成' : '标为已完成' }}
            </button>
            <button
              type="button"
              class="btn-ghost"
              :disabled="store.pending"
              @click="emit('clearInspected'); store.deleteTask(task.id)"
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
        @click="store.page--; emit('clearInspected'); store.fetchTasks()"
      >
        上一页
      </button>
      <button
        type="button"
        :disabled="store.pending || store.page + 1 >= store.totalPages"
        @click="store.page++; emit('clearInspected'); store.fetchTasks()"
      >
        下一页
      </button>
    </div>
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
  flex: 1 1 16rem;
  min-width: 0;
  max-width: 100%;
}

.title-field input {
  flex: 1;
  min-width: 0;
  width: 100%;
}

.search-form {
  max-width: 100%;
}

.search-input {
  flex: 1 1 11rem;
  min-width: 0;
  max-width: 100%;
}

.edit-title-input {
  flex: 1 1 11rem;
  min-width: 0;
  max-width: 100%;
}

.task-list {
  list-style: none;
  margin: 0.75rem 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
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
  min-width: 0;
}

.task-info {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
  min-width: 0;
  overflow-wrap: anywhere;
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
