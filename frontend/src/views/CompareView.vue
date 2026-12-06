<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { stackComparisons } from '@/data/stackComparisons'
import { useLearningStore } from '@/stores/useLearningStore'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import QuizCard from '@/components/QuizCard.vue'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()

const visiblePillars = computed(() =>
  learning.stageFilter === 'all'
    ? stackComparisons
    : stackComparisons.filter(p => p.stage === learning.stageFilter),
)

const activePillar = computed(() => {
  const id = typeof route.query.pillar === 'string' ? route.query.pillar : ''
  return visiblePillars.value.find(p => p.id === id) ?? visiblePillars.value[0] ?? stackComparisons[0]
})

function selectPillar(id: string) {
  router.replace({ query: { ...route.query, pillar: id } })
}
</script>

<template>
  <section class="split-workspace" aria-label="技术栈深度对比">
    <aside class="sidebar-panel">
      <div class="sidebar-group-title">
        {{ learning.stageFilter === 'all' ? '八大核心对比维度' : `${learning.stageFilter} 阶段专题` }}
      </div>
      <button
        v-for="item in visiblePillars"
        :key="item.id"
        type="button"
        class="sidebar-btn"
        :aria-pressed="activePillar.id === item.id"
        @click="selectPillar(item.id)"
      >
        <span>{{ item.title }}</span>
        <span style="display: inline-flex; align-items: center; gap: 0.3rem;">
          <span class="stage-badge" :class="'stage-' + item.stage">{{ item.stage }}</span>
          <span v-if="learning.isCompleted(item.id)" class="check-dot" aria-label="已掌握">✓</span>
        </span>
      </button>
    </aside>

    <article class="card">
      <div class="section-header">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="stage-badge" :class="'stage-' + activePillar.stage">{{ activePillar.stage }}</span>
            <h2 style="margin: 0;">{{ activePillar.title }}</h2>
          </div>
          <p>{{ activePillar.subtitle }}</p>
        </div>
        <button
          type="button"
          :aria-pressed="learning.isCompleted(activePillar.id)"
          @click="learning.toggleCompleted(activePillar.id)"
        >
          {{ learning.isCompleted(activePillar.id) ? '✓ 已掌握' : '标记为已掌握' }}
        </button>
      </div>

      <p>{{ activePillar.summary }}</p>

      <table class="compare-table">
        <thead>
          <tr>
            <th>对比维度</th>
            <th v-if="learning.isVueFirst">Vue / TypeScript（前端）</th>
            <th v-else>Java / Spring Boot（后端）</th>
            <th v-if="learning.isVueFirst">Java / Spring Boot（后端）</th>
            <th v-else>Vue / TypeScript（前端）</th>
            <th>全栈心智迁移要点</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in activePillar.rows" :key="row.dimension">
            <td class="col-nowrap"><strong>{{ row.dimension }}</strong></td>
            <td>{{ learning.isVueFirst ? row.vueSide : row.springSide }}</td>
            <td>{{ learning.isVueFirst ? row.springSide : row.vueSide }}</td>
            <td>{{ row.takeaway }}</td>
          </tr>
        </tbody>
      </table>

      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">{{ activePillar.vueCodeTitle }}</span>
          <CodeBlock :source="activePillar.vueCode" language="typescript" title="TypeScript" />
        </template>
        <template #spring>
          <span class="side-badge">{{ activePillar.springCodeTitle }}</span>
          <CodeBlock :source="activePillar.springCode" language="java" title="Java 17" />
        </template>
      </DualCodeCompare>

      <div class="callout-warn">
        <strong>常见踩坑与思维误区：</strong>
        <ul style="margin: 0.4rem 0 0; padding-left: 1.2rem;">
          <li v-for="(tip, idx) in activePillar.pitfalls" :key="idx">{{ tip }}</li>
        </ul>
      </div>

      <div class="pill-group" style="margin-top: 1rem;">
        <RouterLink
          v-if="activePillar.relatedPairId"
          class="nav-link"
          :to="{ path: '/guide', query: { tab: 'pairs', pair: activePillar.relatedPairId } }"
        >
          查看本专题对应的真实源码对照 →
        </RouterLink>
        <RouterLink class="nav-link" to="/lab">
          前往链路实验室实操演练 →
        </RouterLink>
      </div>

      <QuizCard :quiz="activePillar.quiz" :topic-id="activePillar.id" />
    </article>
  </section>
</template>
