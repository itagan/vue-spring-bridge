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

const pillarIdx = computed(() => visiblePillars.value.findIndex(p => p.id === activePillar.value.id))
const prevPillar = computed(() => (pillarIdx.value > 0 ? visiblePillars.value[pillarIdx.value - 1] : null))
const nextPillar = computed(() =>
  pillarIdx.value >= 0 && pillarIdx.value < visiblePillars.value.length - 1
    ? visiblePillars.value[pillarIdx.value + 1]
    : null,
)

function selectPillar(id: string) {
  router.replace({ query: { ...route.query, pillar: id } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <section class="split-workspace" aria-label="技术栈深度对比">
    <aside class="sidebar-panel">
      <div class="subview-switch full-subview-switch" role="navigation" aria-label="工程与架构视图切换">
        <RouterLink to="/engineering" class="subview-pill">🛠 工程化</RouterLink>
        <RouterLink to="/compare" class="subview-pill is-active">🏛 架构体系</RouterLink>
      </div>
      <div class="sidebar-group-title" style="margin-top: 0;">按阶段过滤专题</div>
      <div class="local-stage-pills" role="group" aria-label="按阶段筛选对比专题">
        <button
          v-for="st in (['all', 'L1', 'L2', 'L3'] as const)"
          :key="st"
          type="button"
          class="mini-stage-btn"
          :aria-pressed="learning.stageFilter === st"
          @click="learning.setStageFilter(st)"
        >
          {{ st === 'all' ? '全部' : st }}
        </button>
      </div>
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

      <div class="table-scroll">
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
      </div>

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

      <footer class="card-nav-footer">
        <button
          type="button"
          :disabled="!prevPillar"
          @click="prevPillar && selectPillar(prevPillar.id)"
        >
          ← 上一专题
        </button>
        <span style="font-size: 0.82rem; color: var(--muted);">
          专题 {{ pillarIdx + 1 }} / {{ visiblePillars.length }}
        </span>
        <button
          v-if="nextPillar"
          type="button"
          class="primary"
          @click="learning.markCompleted(activePillar.id); selectPillar(nextPillar.id)"
        >
          ✓ 掌握并看下一专题 →
        </button>
        <button
          v-else
          type="button"
          class="primary"
          @click="learning.markCompleted(activePillar.id)"
        >
          ✓ 标记掌握本专题
        </button>
      </footer>
    </article>
  </section>
</template>
