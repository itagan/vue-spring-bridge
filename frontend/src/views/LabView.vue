<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { findProjectFile, pipelineStages } from '@/data/projectFiles'
import { useTaskStore } from '@/stores/useTaskStore'
import type { TaskPriority } from '@/types/task'
import CodeBlock from '@/components/CodeBlock.vue'
import FlowPipeline from '@/components/FlowPipeline.vue'

const store = useTaskStore()
const activeStageId = ref(pipelineStages[0].id)
const newTitle = ref('验证前后端全栈链路')
const newPriority = ref<TaskPriority>('HIGH')
const targetId = ref(1)

const activeStage = computed(
  () => pipelineStages.find(s => s.id === activeStageId.value) ?? pipelineStages[0],
)
const stageFile = computed(() => findProjectFile(activeStage.value.fileId))

onMounted(() => {
  if (!store.tasks.length) {
    store.fetchTasks()
  }
})

async function handleCreate() {
  await store.createTask({ title: newTitle.value, priority: newPriority.value })
}

async function handleTrigger400() {
  await store.createTask({ title: '   ', priority: 'MEDIUM' })
}

async function handleTrigger404() {
  await store.deleteTask(9999)
}

function formatJson(value: unknown): string {
  if (value === null || value === undefined) return '无正文'
  return JSON.stringify(value, null, 2)
}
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
            @click="store.setDemoMode(false); store.fetchTasks()"
          >
            真实 Spring Boot (8080)
          </button>
          <button
            type="button"
            :aria-pressed="store.useDemo"
            @click="store.setDemoMode(true); store.fetchTasks()"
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
        <strong>{{ activeStage.label }}（{{ activeStage.tech }}）：</strong>
        {{ activeStage.summary }}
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
          <p>支持正常 CRUD 与故意触发 400 校验失败 / 404 不存在，观察统一信封与 Trace Header。</p>
        </div>
        <div class="pill-group">
          <button type="button" :disabled="store.pending" @click="store.fetchTasks()">
            刷新列表 (GET)
          </button>
          <button type="button" :disabled="store.pending" @click="handleTrigger400">
            触发 400 校验失败
          </button>
          <button type="button" :disabled="store.pending" @click="handleTrigger404">
            触发 404 不存在
          </button>
        </div>
      </div>

      <form class="pill-group" style="margin-bottom: 1rem;" @submit.prevent="handleCreate">
        <label>
          新任务标题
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

      <div class="pill-group" style="margin-bottom: 0.75rem;">
        <span>筛选：</span>
        <button
          type="button"
          :aria-pressed="store.filter === 'all'"
          @click="store.filter = 'all'; store.fetchTasks()"
        >
          全部
        </button>
        <button
          type="button"
          :aria-pressed="store.filter === 'open'"
          @click="store.filter = 'open'; store.fetchTasks()"
        >
          待完成
        </button>
        <button
          type="button"
          :aria-pressed="store.filter === 'done'"
          @click="store.filter = 'done'; store.fetchTasks()"
        >
          已完成
        </button>
      </div>

      <p v-if="store.error" role="alert" class="callout-error">{{ store.error }}</p>

      <ul v-if="store.filteredTasks.length" class="task-list">
        <li v-for="task in store.filteredTasks" :key="task.id" class="task-row">
          <div class="task-info">
            <span class="task-id">#{{ task.id }}</span>
            <span class="task-priority">{{ task.priority }}</span>
            <span :class="{ 'task-done': task.done }">{{ task.title }}</span>
          </div>
          <div class="pill-group">
            <button
              type="button"
              :disabled="store.pending"
              @click="store.updateTask(task.id, { done: !task.done })"
            >
              {{ task.done ? '标为待完成' : '标为已完成' }} (PATCH)
            </button>
            <button
              type="button"
              :disabled="store.pending"
              @click="targetId = task.id; store.deleteTask(task.id)"
            >
              删除 (DELETE)
            </button>
          </div>
        </li>
      </ul>
      <p v-else class="callout-note">当前筛选条件下暂无任务。</p>

      <div v-if="store.lastExchange" class="dual-grid" style="margin-top: 1.25rem;">
        <div class="dual-col">
          <span class="side-badge">
            请求报文 · {{ store.lastExchange.method }} {{ store.lastExchange.url }}
          </span>
          <CodeBlock
            :source="formatJson(store.lastExchange.requestBody)"
            language="json"
            title="Request JSON"
          />
        </div>
        <div class="dual-col">
          <span class="side-badge">
            响应报文 · HTTP {{ store.lastExchange.status }} · X-Request-Id: {{ store.lastExchange.requestId }} · {{ store.lastExchange.durationMs }}ms
          </span>
          <CodeBlock
            :source="formatJson(store.lastExchange.responseBody)"
            language="json"
            title="Response JSON (ApiResponse)"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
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
