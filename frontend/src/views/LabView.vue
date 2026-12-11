<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { findLineNumber, findProjectFile, pipelineStages } from '@/data/projectFiles'
import { useLearningStore } from '@/stores/useLearningStore'
import { useTaskStore } from '@/stores/useTaskStore'
import type { HttpExchange } from '@/types/task'
import { resolvePipelineFlow } from '@/utils/executionTrace'
import CodeBlock from '@/components/CodeBlock.vue'
import FlowPipeline from '@/components/FlowPipeline.vue'
import LabConsole from '@/components/LabConsole.vue'
import LabTracePanel from '@/components/LabTracePanel.vue'

const store = useTaskStore()
const learning = useLearningStore()
const activeStageId = ref(pipelineStages[0].id)
const inspectedExchange = ref<HttpExchange | null>(null)

const activeExchange = computed(() => inspectedExchange.value ?? store.lastExchange)
const pipelineFlow = computed(() => resolvePipelineFlow(activeExchange.value))

const activeStage = computed(
  () => pipelineStages.find(s => s.id === activeStageId.value) ?? pipelineStages[0],
)
const isAuthFilterInspect = computed(
  () => activeStage.value.id === 'stage-filter' && Boolean(activeExchange.value?.url.includes('/admin/audit')),
)
const activeNPlusOneMode = computed<'naive' | 'fetch-join' | null>(() => {
  const ex = activeExchange.value
  if (!ex?.url.includes('/n-plus-one')) return null
  const reportMode = (ex.responseBody as { data?: { mode?: string } } | null)?.data?.mode
  if (reportMode === 'fetch-join' || reportMode === 'naive') return reportMode
  const queryMode = new URL(ex.url, 'http://localhost').searchParams.get('mode')
  return queryMode?.toLowerCase() === 'fetch-join' ? 'fetch-join' : 'naive'
})
const isJpaLazyNPlusOneInspect = computed(
  () => activeStage.value.id === 'stage-jpa' && activeNPlusOneMode.value === 'naive',
)
const isJpaFetchJoinInspect = computed(
  () => activeStage.value.id === 'stage-jpa' && activeNPlusOneMode.value === 'fetch-join',
)
const stageFile = computed(() => {
  if (isAuthFilterInspect.value) return findProjectFile('be-auth-filter')
  if (isJpaLazyNPlusOneInspect.value) return findProjectFile('be-service')
  return findProjectFile(activeStage.value.fileId)
})
const stageFocusLine = computed(() => {
  if (isAuthFilterInspect.value) {
    const status = activeExchange.value?.status
    const marker =
      status === 401
        ? 'SC_UNAUTHORIZED'
        : status === 403
          ? 'SC_FORBIDDEN'
          : 'ADMIN_TOKEN.equals'
    return findLineNumber(stageFile.value.source, marker)
  }
  if (isJpaLazyNPlusOneInspect.value) {
    return findLineNumber(stageFile.value.source, 't.getSubtasks().stream()')
  }
  if (isJpaFetchJoinInspect.value) {
    return findLineNumber(stageFile.value.source, 'findAllWithSubtasks')
  }
  return findLineNumber(stageFile.value.source, activeStage.value.focusMarker)
})
const activeStageTech = computed(() => {
  if (isJpaLazyNPlusOneInspect.value) return 'TaskService · @OneToMany(LAZY)'
  if (isJpaFetchJoinInspect.value) return 'TaskRepository · LEFT JOIN FETCH'
  return activeStage.value.tech
})
const activeStageSummary = computed(() => {
  if (isJpaLazyNPlusOneInspect.value) {
    return 'TaskService.inspectNPlusOne 先查出主任务列表，随后遍历访问每条任务的懒加载子任务时会逐条追加 SQL 查询（N+1）。'
  }
  if (isJpaFetchJoinInspect.value) {
    return 'TaskRepository.findAllWithSubtasks() 通过 LEFT JOIN FETCH 用一次关联查询同时加载主任务和子任务，避免逐条追加子查询。'
  }
  return activeStage.value.summary
})

watch(
  () => pipelineFlow.value.interceptedStageId,
  (interceptedId) => {
    if (interceptedId) {
      activeStageId.value = interceptedId
    }
  },
)

function switchMode(useDemo: boolean) {
  if (store.pending) return
  if (!useDemo && store.isPagesBuild) return
  store.setDemoMode(useDemo)
  inspectedExchange.value = null
  store.fetchTasks()
}

onMounted(() => {
  if (!store.tasks.length) {
    store.fetchTasks()
  }
})
</script>

<template>
  <div class="lab-page">
    <section class="card lab-card" aria-label="全栈请求链路">
      <div class="section-header">
        <div>
          <h2>业务链路实验室</h2>
          <p>点击下方任意环节查看对应层源码（动态定位关键行），并在控制台发送真实或模拟请求。</p>
        </div>
        <div class="lab-mode-controls">
          <div class="pill-group" role="group" aria-label="运行模式与实战切换">
            <div class="subview-switch" role="navigation" aria-label="实验与测验切换">
              <RouterLink to="/lab" class="subview-pill is-active">🔬 链路实验</RouterLink>
              <RouterLink to="/playground" class="subview-pill">⚡ 双端沙盒</RouterLink>
              <RouterLink to="/quiz" class="subview-pill">🎯 闯关测验</RouterLink>
            </div>
            <button
              type="button"
              :disabled="store.isPagesBuild || store.pending"
              :aria-describedby="store.isPagesBuild ? 'lab-pages-mode-note' : undefined"
              :aria-pressed="!store.useDemo"
              @click="switchMode(false)"
            >
              真实 Spring Boot (8080)
            </button>
            <button
              type="button"
              :disabled="store.pending"
              :aria-pressed="store.useDemo"
              @click="switchMode(true)"
            >
              浏览器模拟模式
            </button>
          </div>
          <p v-if="store.isPagesBuild" id="lab-pages-mode-note" class="pages-mode-note" role="note">
            线上实验使用浏览器模拟。要使用真实后端，请在本地启动前端和 Spring Boot 后端。
          </p>
        </div>
      </div>

      <FlowPipeline
        :stages="pipelineStages"
        :active-stage-id="activeStageId"
        :flow-states="pipelineFlow.states"
        :flow-headline="pipelineFlow.headline"
        @select="activeStageId = $event.id"
      />

      <div class="callout-note">
        <div>
          <strong>{{ activeStage.label }}（{{ activeStageTech }}）：</strong>
          {{ activeStageSummary }}
        </div>
        <div style="margin-top: 0.45rem; font-size: 0.9rem; color: var(--muted);">
          <strong>阶段指引：</strong>
          <span v-if="learning.stageFilter === 'L1'">
            <span class="stage-badge stage-L1">L1 入门</span> 先点击「新增任务 (POST)」与「刷新列表 (GET)」，观察请求/响应 JSON 与状态码 201 / 200。
          </span>
          <span v-else-if="learning.stageFilter === 'L2'">
            <span class="stage-badge stage-L2">L2 进阶</span> 尝试行内「编辑 (PATCH)」修改标题或优先级，并点击「400 / 404」按钮观察 <code>@RestControllerAdvice</code> 的错误信封。
          </span>
          <span v-else-if="learning.stageFilter === 'L3'">
            <span class="stage-badge stage-L3">L3 实战</span> 尝试点击「409 并发冲突」验证 JPA <code>@Version</code> 乐观锁，并观察 <code>X-Request-Id</code> 与 <code>X-Duration-Ms</code>。
          </span>
          <span v-else>
            可先从 L1（POST/GET 联调）→ L2（PATCH 局部更新与 400/404 异常）→ L3（409 乐观锁与事务链路）逐步体验。
          </span>
        </div>
      </div>

      <div class="lab-code-wrap">
        <CodeBlock
          :source="stageFile.source"
          :language="stageFile.language"
          :title="stageFile.path"
          :active-line="stageFocusLine"
        />
      </div>
    </section>

    <section class="card lab-card" aria-label="实时请求控制台">
      <LabConsole @clear-inspected="inspectedExchange = null" />
      <LabTracePanel
        :inspected-exchange="inspectedExchange"
        @inspect="inspectedExchange = $event"
        @clear-inspected="inspectedExchange = null"
      />
    </section>
  </div>
</template>

<style scoped>
.lab-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  min-width: 0;
}

.lab-card {
  min-width: 0;
  max-width: 100%;
}

.lab-card :deep(.section-header > div),
.lab-card :deep(.callout-note) {
  min-width: 0;
  overflow-wrap: anywhere;
}

.lab-card :deep(.subview-switch) {
  max-width: 100%;
  flex-wrap: wrap;
}

.lab-mode-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  min-width: 0;
  max-width: 100%;
}

.pages-mode-note {
  margin: 0;
  max-width: 100%;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--muted);
  overflow-wrap: anywhere;
}

.lab-code-wrap {
  margin-top: 0.75rem;
  min-width: 0;
  max-width: 100%;
}
</style>
