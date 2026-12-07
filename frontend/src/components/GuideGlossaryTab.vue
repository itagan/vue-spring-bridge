<script setup lang="ts">
import { computed, ref } from 'vue'
import { glossaryItems } from '@/data/glossary'
import { useLearningStore } from '@/stores/useLearningStore'

const learning = useLearningStore()
const query = ref('')

const filteredGlossary = computed(() => {
  const term = query.value.trim().toLowerCase()
  return glossaryItems.filter(
    item =>
      (learning.stageFilter === 'all' || item.stage === learning.stageFilter) &&
      (!term ||
        [item.frontendTerm, item.backendTerm, item.category, item.explanation]
          .join(' ')
          .toLowerCase()
          .includes(term)),
  )
})
</script>

<template>
  <div style="display: grid; gap: 1rem;">
    <div class="pill-group" style="justify-content: space-between;">
      <input
        v-model="query"
        type="search"
        placeholder="搜索术语，如 DTO / IoC / Filter / CORS / @Transactional"
        style="min-width: min(18rem, 100%); flex: 1;"
      >
      <div class="pill-group" role="group" aria-label="按阶段筛选术语">
        <button
          v-for="st in (['all', 'L1', 'L2', 'L3'] as const)"
          :key="st"
          type="button"
          class="mini-stage-btn"
          style="padding: 0.3rem 0.55rem;"
          :aria-pressed="learning.stageFilter === st"
          @click="learning.setStageFilter(st)"
        >
          {{ st === 'all' ? '全部' : st }}
        </button>
        <span style="font-size: 0.84rem; color: var(--muted);">
          {{ filteredGlossary.length }} / {{ glossaryItems.length }} 组
        </span>
      </div>
    </div>

    <div class="table-scroll">
      <table class="compare-table" style="margin-top: 0;">
        <thead>
          <tr>
            <th>阶段</th>
            <th>类别</th>
            <th>{{ learning.isVueFirst ? '前端概念 (Vue / TS)' : '后端概念 (Java / Spring)' }}</th>
            <th>{{ learning.isVueFirst ? '后端对应 (Java / Spring)' : '前端对应 (Vue / TS)' }}</th>
            <th>核心差异与等价关系</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredGlossary" :key="item.id">
            <td class="col-nowrap"><span class="stage-badge" :class="'stage-' + item.stage">{{ item.stage }}</span></td>
            <td class="col-nowrap">{{ item.category }}</td>
            <td><strong>{{ learning.isVueFirst ? item.frontendTerm : item.backendTerm }}</strong></td>
            <td><strong>{{ learning.isVueFirst ? item.backendTerm : item.frontendTerm }}</strong></td>
            <td>{{ item.explanation }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
