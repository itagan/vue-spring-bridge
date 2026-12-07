<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { runJsSnippet, wrapJavaForPlayground, type RunResult } from '@/utils/codeRunner'

const props = withDefaults(
  defineProps<{
    initialCode: string
    isTypeScript?: boolean
    javaCode?: string
    expectedJavaOutput?: string
    defaultOpen?: boolean
  }>(),
  {
    isTypeScript: false,
    javaCode: '',
    expectedJavaOutput: '',
    defaultOpen: false,
  },
)

const expanded = ref(props.defaultOpen)
const editableCode = ref(props.initialCode)
const running = ref(false)
const result = ref<RunResult | null>(null)
const javaCopied = ref(false)

watch(
  () => props.initialCode,
  (next) => {
    editableCode.value = next
    result.value = null
    if (expanded.value) {
      execute()
    }
  },
)

onMounted(() => {
  if (props.defaultOpen) {
    execute()
  }
})

async function toggleExpand() {
  expanded.value = !expanded.value
  if (expanded.value && !result.value) {
    await execute()
  }
}

async function execute() {
  running.value = true
  result.value = await runJsSnippet(editableCode.value, props.isTypeScript)
  running.value = false
}

function resetCode() {
  editableCode.value = props.initialCode
  execute()
}

function onEditorKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
    e.preventDefault()
    execute()
  }
}

async function copyFullJava() {
  if (!props.javaCode) return
  try {
    await navigator.clipboard.writeText(wrapJavaForPlayground(props.javaCode))
    javaCopied.value = true
    setTimeout(() => {
      javaCopied.value = false
    }, 1600)
  } catch {
    javaCopied.value = false
  }
}
</script>

<template>
  <div class="runner-wrap">
    <div v-if="!defaultOpen" class="runner-trigger-row">
      <button
        type="button"
        class="runner-toggle-btn"
        :aria-expanded="expanded"
        @click="toggleExpand"
      >
        {{ expanded ? '▾ 收起在线试跑沙盒' : '▶ 在线改代码试跑（支持修改参数即时运行）' }}
      </button>

      <div v-if="expanded && javaCode" class="pill-group">
        <button type="button" class="btn-ghost btn-xs" @click="copyFullJava">
          {{ javaCopied ? '✓ 已复制完整 Main.java' : '复制可运行 Main.java' }}
        </button>
        <a
          href="https://dev.java/playground/"
          target="_blank"
          rel="noopener noreferrer"
          class="ext-java-link"
        >
          去 dev.java 在线跑 Java ↗
        </a>
      </div>
    </div>

    <div v-if="expanded" class="runner-body">
      <div class="runner-col">
        <div class="runner-bar">
          <span>✏️ 可编辑 JS/TS 沙盒（内置示例 tasks 数据 · Ctrl+Enter 运行）</span>
          <div class="pill-group">
            <button type="button" class="btn-xs" @click="resetCode">重置</button>
            <button type="button" class="primary btn-xs" :disabled="running" @click="execute">
              {{ running ? '运行中…' : '▶ 运行' }}
            </button>
          </div>
        </div>
        <textarea
          v-model="editableCode"
          class="runner-editor"
          rows="7"
          spellcheck="false"
          aria-label="可编辑沙盒代码"
          @keydown="onEditorKeydown"
        />
      </div>

      <div class="runner-col">
        <div class="runner-bar">
          <span>🖥 浏览器实时执行结果</span>
          <span v-if="result" class="muted-xs">{{ result.durationMs }} ms</span>
        </div>
        <div class="runner-output" role="status" aria-live="polite">
          <template v-if="result">
            <div v-for="(line, idx) in result.logs" :key="idx" class="out-line">
              <span class="out-prefix">&gt;</span> {{ line }}
            </div>
            <div v-if="result.returnValue !== undefined" class="out-return">
              <span class="out-prefix">⇒</span> {{ result.returnValue }}
            </div>
            <div v-if="!result.ok && result.error" class="out-error">
              ✗ {{ result.error }}
            </div>
            <div
              v-if="result.ok && !result.logs.length && result.returnValue === undefined"
              class="out-muted"
            >
              ✓ 执行完成（可用 console.log(...) 打印任意中间变量）
            </div>
          </template>

          <div v-if="expectedJavaOutput" class="java-expect-box">
            <div class="java-expect-label">☕ Java 17 侧对照输出：</div>
            <pre class="java-expect-pre">{{ expectedJavaOutput }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.runner-wrap {
  margin-top: 0.65rem;
}

.runner-trigger-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.runner-toggle-btn {
  font-size: 0.83rem;
  padding: 0.36rem 0.75rem;
  border-color: var(--green-border);
  color: var(--green);
  background: color-mix(in srgb, var(--green-soft) 45%, var(--paper));
  font-weight: 600;
}

.btn-xs {
  padding: 0.2rem 0.55rem;
  font-size: 0.76rem;
}

.ext-java-link {
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
}

.runner-body {
  margin-top: 0.55rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
  padding: 0.85rem;
  border-radius: 11px;
  border: 1px solid var(--green-border);
  background: var(--surface);
}

.runner-col {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}

.runner-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--muted);
}

.muted-xs {
  font-weight: 400;
}

.runner-editor {
  width: 100%;
  min-height: 9.5rem;
  resize: vertical;
  padding: 0.65rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--code-border);
  background: var(--code-bg);
  color: var(--code-ink);
  font: 0.83rem/1.55 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.runner-output {
  flex: 1;
  min-height: 9.5rem;
  padding: 0.65rem 0.75rem;
  border-radius: 8px;
  border: 1px solid var(--code-border);
  background: var(--code-bg);
  color: var(--code-ink);
  font: 0.82rem/1.55 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow-x: auto;
}

.out-line {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.out-prefix {
  color: #69c597;
  font-weight: 700;
  margin-right: 0.35rem;
}

.out-return {
  color: #8ec5fc;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.out-error {
  color: #f5a39e;
  white-space: pre-wrap;
}

.out-muted {
  color: #8aa397;
}

.java-expect-box {
  margin-top: auto;
  padding-top: 0.5rem;
  border-top: 1px dashed #33463d;
}

.java-expect-label {
  font-size: 0.75rem;
  color: #e6c67c;
  margin-bottom: 0.2rem;
}

.java-expect-pre {
  margin: 0;
  font: inherit;
  color: #cfe3d8;
  white-space: pre-wrap;
}

@media (max-width: 900px) {
  .runner-body {
    grid-template-columns: 1fr;
  }
}
</style>
