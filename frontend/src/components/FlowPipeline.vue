<script setup lang="ts">
import type { PipelineStage } from '@/types/learning'
import type { StageFlowState } from '@/utils/executionTrace'

const props = withDefaults(
  defineProps<{
    stages: PipelineStage[]
    activeStageId: string
    flowStates?: Record<string, StageFlowState>
    flowHeadline?: string
  }>(),
  {
    flowStates: () => ({}),
    flowHeadline: '',
  },
)

const emit = defineEmits<{
  select: [stage: PipelineStage]
}>()

function stateOf(id: string): StageFlowState {
  return props.flowStates[id] ?? 'idle'
}

function badgeText(st: StageFlowState): string {
  if (st === 'passed') return '✓ 通过'
  if (st === 'intercepted') return '⚠ 拦截'
  if (st === 'rollback') return '↺ 回滚'
  if (st === 'skipped') return '未触达'
  return ''
}
</script>

<template>
  <div class="pipeline-container">
    <div v-if="flowHeadline" class="pipeline-live-bar" aria-live="polite">
      <span class="live-dot" aria-hidden="true" />
      <span><strong>最近请求流转：</strong>{{ flowHeadline }}</span>
    </div>

    <div class="pipeline-wrap" role="group" aria-label="全栈请求链路阶段">
      <template v-for="(stage, idx) in stages" :key="stage.id">
        <button
          type="button"
          class="pipeline-node"
          :class="'is-flow-' + stateOf(stage.id)"
          :aria-pressed="activeStageId === stage.id"
          @click="emit('select', stage)"
        >
          <div class="node-top-row">
            <span class="node-step">{{ idx + 1 }}. {{ stage.label }}</span>
            <span v-if="badgeText(stateOf(stage.id))" class="flow-tag" :class="'tag-' + stateOf(stage.id)">
              {{ badgeText(stateOf(stage.id)) }}
            </span>
          </div>
          <span class="node-tech">{{ stage.tech }}</span>
        </button>
        <span v-if="idx < stages.length - 1" class="pipeline-arrow" aria-hidden="true">→</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.pipeline-container {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
  min-width: 0;
}

.pipeline-live-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.84rem;
  color: var(--muted);
  min-width: 0;
  overflow-wrap: anywhere;
}

.live-dot {
  width: 0.52rem;
  height: 0.52rem;
  border-radius: 999px;
  background: var(--green);
  flex-shrink: 0;
}

.pipeline-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  padding: 0.85rem;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
  min-width: 0;
  max-width: 100%;
}

.pipeline-node {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.18rem;
  padding: 0.5rem 0.72rem;
  min-width: 9.2rem;
  max-width: 100%;
  background: var(--paper);
}

@media (max-width: 600px) {
  .pipeline-node {
    flex: 1 1 8.5rem;
    min-width: 0;
  }
}

.pipeline-node.is-flow-intercepted {
  border-color: var(--warn-ink);
  background: var(--warn-bg);
  color: var(--warn-ink);
}

.pipeline-node.is-flow-skipped {
  opacity: 0.58;
  border-style: dashed;
}

.node-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
}

.node-step {
  font-size: 0.83rem;
  font-weight: 600;
}

.flow-tag {
  font-size: 0.68rem;
  padding: 0.04rem 0.34rem;
  border-radius: 4px;
  font-weight: 700;
  white-space: nowrap;
}

.tag-passed {
  background: var(--green-soft);
  color: var(--green);
}

.tag-intercepted {
  background: var(--error-bg);
  color: var(--error-ink);
}

.tag-rollback {
  background: var(--warn-bg);
  color: var(--warn-ink);
}

.tag-skipped {
  background: var(--surface);
  color: var(--muted);
}

.node-tech {
  font-size: 0.75rem;
  color: var(--muted);
  text-align: left;
}

.pipeline-arrow {
  color: var(--muted);
  font-weight: 700;
}
</style>
