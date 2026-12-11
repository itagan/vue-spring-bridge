<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { debugPlaybook } from '@/data/guideMeta'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import type { HttpExchange } from '@/types/task'
import { buildCurlCommand, buildExecutionTrace } from '@/utils/executionTrace'
import CodeBlock from '@/components/CodeBlock.vue'

const props = defineProps<{
  inspectedExchange: HttpExchange | null
}>()

const emit = defineEmits<{
  inspect: [exchange: HttpExchange]
}>()

const store = useTaskStore()
const learning = useLearningStore()

const shownExchange = computed(() => props.inspectedExchange ?? store.lastExchange)
const executionTrace = computed(() =>
  shownExchange.value ? buildExecutionTrace(shownExchange.value) : null,
)
const copiedCurl = ref(false)
const curlCopyError = ref('')
const manualCurlCommand = ref('')
let copyResetTimer: ReturnType<typeof setTimeout> | null = null
let copyAttemptSeq = 0

function clearCurlFeedback() {
  copyAttemptSeq += 1
  if (copyResetTimer !== null) {
    clearTimeout(copyResetTimer)
    copyResetTimer = null
  }
  copiedCurl.value = false
  curlCopyError.value = ''
  manualCurlCommand.value = ''
}

watch(shownExchange, () => {
  clearCurlFeedback()
})

onBeforeUnmount(() => {
  clearCurlFeedback()
})

function formatJson(value: unknown): string {
  if (value === null || value === undefined) return '无正文'
  return JSON.stringify(value, null, 2)
}

async function copyCurl() {
  const targetExchange = shownExchange.value
  if (!targetExchange) return
  const cmd = buildCurlCommand(targetExchange)
  clearCurlFeedback()
  const attemptId = copyAttemptSeq
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      throw new Error('Clipboard API unavailable')
    }
    await navigator.clipboard.writeText(cmd)
    if (attemptId !== copyAttemptSeq || shownExchange.value !== targetExchange) return
    copiedCurl.value = true
    copyResetTimer = setTimeout(() => {
      if (attemptId !== copyAttemptSeq) return
      copiedCurl.value = false
      copyResetTimer = null
    }, 1500)
  } catch {
    if (attemptId !== copyAttemptSeq || shownExchange.value !== targetExchange) return
    curlCopyError.value = '无法自动写入剪贴板，请手动选中下方 curl 命令复制。'
    manualCurlCommand.value = cmd
  }
}
</script>

<template>
  <div>
    <div v-if="store.history.length" style="margin-top: 1.1rem;">
      <div class="sidebar-group-title" style="margin-top: 0;">最近请求历史（点击可回看报文）</div>
      <div class="pill-group">
        <button
          v-for="(item, idx) in store.history"
          :key="item.requestId + '-' + idx"
          type="button"
          class="history-pill-btn"
          :aria-pressed="shownExchange === item"
          @click="emit('inspect', item)"
        >
          {{ item.method }} {{ item.url }} · {{ item.status }} ({{ item.durationMs }}ms)
        </button>
      </div>
    </div>

    <div v-if="shownExchange" class="dual-grid" style="margin-top: 1rem;">
      <div class="dual-col">
        <div class="request-head-row">
          <span class="side-badge">
            请求报文 · {{ shownExchange.method }} {{ shownExchange.url }}
          </span>
          <button type="button" class="btn-ghost btn-curl" @click="copyCurl">
            {{ copiedCurl ? '✓ 已复制 curl' : '📋 复制 curl' }}
          </button>
        </div>
        <div v-if="curlCopyError" class="curl-copy-fallback">
          <p class="curl-copy-status" role="alert">{{ curlCopyError }}</p>
          <textarea
            class="curl-manual-field"
            :value="manualCurlCommand"
            readonly
            rows="2"
            aria-label="可手动复制的 curl 命令"
            @focus="($event.target as HTMLTextAreaElement).select()"
          />
        </div>
        <div v-if="shownExchange.requestHeaders" class="header-preview">
          <span v-for="(val, key) in shownExchange.requestHeaders" :key="key">
            <strong>{{ key }}:</strong> <code>{{ val }}</code>
          </span>
        </div>
        <CodeBlock
          :source="formatJson(shownExchange.requestBody)"
          language="json"
          title="Request JSON"
        />
      </div>
      <div class="dual-col">
        <span class="side-badge">
          响应报文 · HTTP {{ shownExchange.status }} · X-Request-Id: {{ shownExchange.requestId }} · {{ shownExchange.durationMs }}ms
          <template v-if="shownExchange.cacheStatus"> · X-Cache: {{ shownExchange.cacheStatus }}</template>
          <template v-if="shownExchange.sqlCount !== undefined"> · X-Sql-Count: {{ shownExchange.sqlCount }}</template>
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
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0.65rem;">
          <thead>
            <tr>
              <th>现象 / 状态码</th>
              <th>常见原因</th>
              <th>排查定位与修复建议</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in debugPlaybook" :key="row.code">
              <td class="col-nowrap"><strong>{{ row.code }}</strong></td>
              <td>{{ row.cause }}</td>
              <td>{{ row.fix }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </div>
</template>

<style scoped>
.history-pill-btn {
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}

.dual-grid > * {
  min-width: 0;
}

@media (max-width: 900px) {
  .dual-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.side-badge {
  flex-wrap: wrap;
  overflow-wrap: anywhere;
}

.request-head-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-curl {
  font-size: 0.78rem;
  padding: 0.2rem 0.55rem;
}

.curl-copy-fallback {
  margin: 0.35rem 0 0.45rem;
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  border: 1px solid var(--warn-border);
  background: var(--warn-bg);
  color: var(--warn-ink);
  min-width: 0;
  max-width: 100%;
}

.curl-copy-status {
  margin: 0 0 0.4rem;
  font-size: 0.82rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.curl-manual-field {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  resize: vertical;
  padding: 0.45rem 0.6rem;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: var(--paper);
  color: var(--ink);
  font: 0.78rem/1.45 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow-wrap: anywhere;
  word-break: break-all;
}

.header-preview {
  margin: 0.35rem 0 0.45rem;
  padding: 0.38rem 0.65rem;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 0.8rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  overflow-wrap: anywhere;
}

.trace-list {
  list-style: none;
  margin: 0.45rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
  font-size: 0.88rem;
  overflow-wrap: anywhere;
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
  max-width: 100%;
}
</style>
