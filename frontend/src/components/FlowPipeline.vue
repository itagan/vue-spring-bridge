<script setup lang="ts">
import type { PipelineStage } from '@/types/learning'

defineProps<{
  stages: PipelineStage[]
  activeStageId: string
}>()

const emit = defineEmits<{
  select: [stage: PipelineStage]
}>()
</script>

<template>
  <div class="pipeline-wrap" role="group" aria-label="全栈请求链路阶段">
    <template v-for="(stage, idx) in stages" :key="stage.id">
      <button
        type="button"
        class="pipeline-node"
        :aria-pressed="activeStageId === stage.id"
        @click="emit('select', stage)"
      >
        <span class="node-step">{{ idx + 1 }}. {{ stage.label }}</span>
        <span class="node-tech">{{ stage.tech }}</span>
      </button>
      <span v-if="idx < stages.length - 1" class="pipeline-arrow" aria-hidden="true">→</span>
    </template>
  </div>
</template>

<style scoped>
.pipeline-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  padding: 0.85rem;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--line);
}

.pipeline-node {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0.5rem 0.75rem;
  min-width: 8.5rem;
  background: var(--paper);
}

.node-step {
  font-size: 0.84rem;
  font-weight: 600;
}

.node-tech {
  font-size: 0.75rem;
  color: var(--muted);
}

.pipeline-arrow {
  color: var(--muted);
  font-weight: 700;
}
</style>
