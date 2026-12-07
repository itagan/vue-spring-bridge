<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  externalResources,
  vue3MinorMilestones,
  type ExternalResource,
} from '@/data/externalResources'
import { useLearningStore } from '@/stores/useLearningStore'

type CatFilter = 'all' | ExternalResource['category']

const learning = useLearningStore()
const activeCat = ref<CatFilter>('all')

const categoryLabels: Record<ExternalResource['category'], string> = {
  'js-ts': '阮一峰 ES6 & 现代 JS / TS 经典',
  'vue-diff': 'Vue 2 ↔ Vue 3 官方与开源版本对比',
  'java-spring': 'Java & Spring 官方与跨版本对比',
}

const orderedCategories = computed<Array<ExternalResource['category']>>(() =>
  learning.isVueFirst
    ? ['java-spring', 'vue-diff', 'js-ts']
    : ['js-ts', 'vue-diff', 'java-spring'],
)

const visibleSections = computed(() => {
  const cats = activeCat.value === 'all' ? orderedCategories.value : [activeCat.value]
  return cats.map(cat => ({
    cat,
    title: categoryLabels[cat],
    items: externalResources.filter(r => r.category === cat),
  }))
})
</script>

<template>
  <div class="resources-stack">
    <div class="pill-group" role="tablist" aria-label="延伸学习资源分类">
      <button
        type="button"
        :aria-pressed="activeCat === 'all'"
        @click="activeCat = 'all'"
      >
        全部精选（{{ externalResources.length }}）
      </button>
      <button
        type="button"
        :aria-pressed="activeCat === 'js-ts'"
        @click="activeCat = 'js-ts'"
      >
        ES6 & 现代 JS / TS
      </button>
      <button
        type="button"
        :aria-pressed="activeCat === 'vue-diff'"
        @click="activeCat = 'vue-diff'"
      >
        Vue 2 ↔ Vue 3 版本对比
      </button>
      <button
        type="button"
        :aria-pressed="activeCat === 'java-spring'"
        @click="activeCat = 'java-spring'"
      >
        Java & Spring 权威站
      </button>
    </div>

    <div v-for="sec in visibleSections" :key="sec.cat" class="res-section">
      <h3 class="res-section-title">{{ sec.title }}</h3>
      <div class="res-grid">
        <a
          v-for="item in sec.items"
          :key="item.id"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="res-card"
        >
          <div class="res-card-head">
            <span class="stage-badge stage-L1">{{ item.badge }}</span>
            <span class="res-visit-arrow">直达站点 ↗</span>
          </div>
          <strong class="res-card-title">{{ item.title }}</strong>
          <p class="res-card-desc">{{ item.description }}</p>
          <div class="res-card-foot">
            <strong>适合场景：</strong>{{ item.bestFor }}
          </div>
        </a>
      </div>
    </div>

    <!-- 内置速览：Vue 2 -> Vue 3.0~3.5 各个大小版本核心演进里程碑 -->
    <div class="res-section">
      <h3 class="res-section-title">附：Vue 2 → Vue 3.0 ~ 3.5 各大小版本核心演进脉络速览</h3>
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>版本节点</th>
              <th>核心里程碑定位</th>
              <th>关键语法糖与底层变化</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ms in vue3MinorMilestones" :key="ms.version">
              <td class="col-nowrap"><strong>{{ ms.version }}</strong></td>
              <td><strong>{{ ms.headline }}</strong></td>
              <td>{{ ms.keyFeatures }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.resources-stack {
  display: grid;
  gap: 1.35rem;
}

.res-section {
  display: grid;
  gap: 0.65rem;
}

.res-section-title {
  margin: 0;
  font-size: 1.05rem;
}

.res-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.res-card {
  padding: 1rem 1.1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.res-card:hover {
  border-color: var(--green);
  transform: translateY(-1px);
}

.res-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.res-visit-arrow {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--green);
}

.res-card-title {
  font-size: 0.98rem;
}

.res-card-desc {
  margin: 0;
  font-size: 0.86rem;
  color: var(--muted);
  line-height: 1.55;
}

.res-card-foot {
  margin-top: auto;
  padding-top: 0.4rem;
  border-top: 1px dashed var(--line);
  font-size: 0.8rem;
  color: var(--muted);
}

.res-card-foot strong {
  color: var(--ink);
}

@media (max-width: 900px) {
  .res-grid {
    grid-template-columns: 1fr;
  }
}
</style>
