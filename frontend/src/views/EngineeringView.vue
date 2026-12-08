<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { engineeringTopics } from '@/data/engineeringTopics'
import { cliCommands, coreAnnotationMap, moduleChecklist } from '@/data/guideMeta'
import { useLearningStore } from '@/stores/useLearningStore'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import EngineeringTreeCompare from '@/components/EngineeringTreeCompare.vue'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()

const activeTopic = computed(() => {
  const q = typeof route.query.topic === 'string' ? route.query.topic : ''
  return engineeringTopics.find(t => t.id === q) ?? engineeringTopics[0]
})

const topicIdx = computed(() => engineeringTopics.findIndex(t => t.id === activeTopic.value.id))
const prevTopic = computed(() => (topicIdx.value > 0 ? engineeringTopics[topicIdx.value - 1] : null))
const nextTopic = computed(() =>
  topicIdx.value >= 0 && topicIdx.value < engineeringTopics.length - 1
    ? engineeringTopics[topicIdx.value + 1]
    : null,
)

function selectTopic(id: string) {
  router.replace({ query: { ...route.query, topic: id } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="eng-page-stack">
    <section class="split-workspace" aria-label="Vue 与 Spring Boot 工程化全景对照">
      <aside class="sidebar-panel">
        <div class="subview-switch full-subview-switch" role="navigation" aria-label="工程与架构视图切换">
          <RouterLink to="/engineering" class="subview-pill is-active">🛠 工程化</RouterLink>
          <RouterLink to="/compare" class="subview-pill">🏛 架构体系</RouterLink>
        </div>
        <div class="sidebar-group-title" style="margin-top: 0;">工程化核心对位（{{ engineeringTopics.length }}）</div>
        <button
          v-for="item in engineeringTopics"
          :key="item.id"
          type="button"
          class="sidebar-btn"
          :aria-pressed="activeTopic.id === item.id"
          @click="selectTopic(item.id)"
        >
          <span>{{ item.icon }} {{ item.title }}</span>
          <span v-if="learning.isCompleted(item.id)" class="check-dot" aria-label="已掌握">✓</span>
        </button>

        <div class="sidebar-tip-card">
          <strong>工程化阅读建议</strong>
          <p>
            {{
              learning.isVueFirst
                ? '你已熟悉 package.json 与 Vite，重点观察右侧 Maven pom.xml 如何靠 Starter BOM 省去版本号，以及运行期 Profile 如何外部注入密钥。'
                : '你已熟悉 Maven 与 Spring 容器，重点观察左侧前端为何区分运行时/构建期依赖，以及 Vite 如何用开发代理解决跨域。'
            }}
          </p>
        </div>
      </aside>

      <article class="card">
        <div class="section-header">
          <div>
            <h2 style="margin: 0 0 0.25rem;">{{ activeTopic.icon }} {{ activeTopic.title }}</h2>
            <p>{{ activeTopic.subtitle }}</p>
          </div>
          <button
            type="button"
            :aria-pressed="learning.isCompleted(activeTopic.id)"
            @click="learning.toggleCompleted(activeTopic.id)"
          >
            {{ learning.isCompleted(activeTopic.id) ? '✓ 已掌握' : '标记已掌握' }}
          </button>
        </div>

        <p style="margin-top: 0;">{{ activeTopic.summary }}</p>

        <!-- 第 1 专题内嵌交互式双目录树 -->
        <EngineeringTreeCompare v-if="activeTopic.id === 'eng-structure'" style="margin-bottom: 1rem;" />

        <div class="table-scroll">
          <table class="compare-table">
            <thead>
              <tr>
                <th>工程维度</th>
                <th>{{ learning.isVueFirst ? 'Vue 3 / Vite 工程（已知）' : 'Spring Boot / Maven 工程（已知）' }}</th>
                <th>{{ learning.isVueFirst ? 'Spring Boot / Maven 工程（目标）' : 'Vue 3 / Vite 工程（目标）' }}</th>
                <th>全栈对齐要点</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in activeTopic.rows" :key="row.dimension">
                <td class="col-nowrap"><strong>{{ row.dimension }}</strong></td>
                <td>{{ learning.isVueFirst ? row.vueSide : row.springSide }}</td>
                <td>{{ learning.isVueFirst ? row.springSide : row.vueSide }}</td>
                <td>{{ row.takeaway }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <DualCodeCompare v-if="activeTopic.vueCode && activeTopic.springCode">
          <template #vue>
            <CodeBlock
              :source="activeTopic.vueCode.code"
              :language="activeTopic.vueCode.lang"
              :title="activeTopic.vueCode.title"
            />
          </template>
          <template #spring>
            <CodeBlock
              :source="activeTopic.springCode.code"
              :language="activeTopic.springCode.lang"
              :title="activeTopic.springCode.title"
            />
          </template>
        </DualCodeCompare>

        <div v-if="activeTopic.pitfalls?.length" class="callout-warn">
          <strong>工程高频踩坑提醒：</strong>
          <ul style="margin: 0.35rem 0 0; padding-left: 1.2rem;">
            <li v-for="(tip, idx) in activeTopic.pitfalls" :key="idx">{{ tip }}</li>
          </ul>
        </div>

        <div v-if="activeTopic.relatedPairId" class="pill-group" style="margin-top: 1rem;">
          <RouterLink
            class="nav-link"
            :to="{ path: '/guide', query: { tab: 'pairs', pair: activeTopic.relatedPairId } }"
          >
            打开本仓库对应的真实工程配置文件 →
          </RouterLink>
        </div>

        <footer class="card-nav-footer">
          <button
            type="button"
            :disabled="!prevTopic"
            @click="prevTopic && selectTopic(prevTopic.id)"
          >
            ← 上一专题
          </button>
          <span style="font-size: 0.82rem; color: var(--muted);">
            工程专题 {{ topicIdx + 1 }} / {{ engineeringTopics.length }}
          </span>
          <button
            v-if="nextTopic"
            type="button"
            class="primary"
            @click="learning.markCompleted(activeTopic.id); selectTopic(nextTopic.id)"
          >
            ✓ 掌握并看下一专题 →
          </button>
          <button
            v-else
            type="button"
            class="primary"
            @click="learning.markCompleted(activeTopic.id)"
          >
            ✓ 标记掌握本专题
          </button>
        </footer>
      </article>
    </section>

    <!-- 工程实战速查区：新增业务模块 6 步清单 + CLI 速查 + 新旧工程演进 -->
    <section class="card" aria-label="新增全栈模块标准作业流与 CLI 速查">
      <div class="section-header" style="margin-bottom: 0.85rem;">
        <div>
          <h3 style="margin: 0 0 0.2rem;">从零新增一个全栈业务模块的 6 步标准流水线</h3>
          <p>当你独立承接新需求时，按以下顺序推进前后端开发最稳健。</p>
        </div>
      </div>

      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>步骤</th>
              <th>{{ learning.isVueFirst ? '前端动作（Vue 3 + TS + Pinia）' : '后端动作（Spring Boot + JPA）' }}</th>
              <th>{{ learning.isVueFirst ? '后端动作（Spring Boot + JPA）' : '前端动作（Vue 3 + TS + Pinia）' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in moduleChecklist" :key="item.step">
              <td class="col-nowrap"><strong>{{ item.step }}</strong></td>
              <td>{{ learning.isVueFirst ? item.frontend : item.backend }}</td>
              <td>{{ learning.isVueFirst ? item.backend : item.frontend }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="dual-grid" style="margin-top: 1.25rem;">
        <div class="sub-panel">
          <h4 style="margin: 0 0 0.5rem;">日常 CLI 命令速查</h4>
          <div class="table-scroll">
            <table class="compare-table" style="margin-top: 0;">
              <thead>
                <tr>
                  <th>场景</th>
                  <th>{{ learning.isVueFirst ? '前端 (npm)' : '后端 (Maven)' }}</th>
                  <th>{{ learning.isVueFirst ? '后端 (Maven)' : '前端 (npm)' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cmd in cliCommands" :key="cmd.scene">
                  <td class="col-nowrap"><strong>{{ cmd.scene }}</strong></td>
                  <td><code>{{ learning.isVueFirst ? cmd.vueCmd : cmd.springCmd }}</code></td>
                  <td><code>{{ learning.isVueFirst ? cmd.springCmd : cmd.vueCmd }}</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="sub-panel">
          <h4 style="margin: 0 0 0.5rem;">主流高频注解 ↔ 组合式宏速查</h4>
          <div class="table-scroll">
            <table class="compare-table" style="margin-top: 0;">
              <thead>
                <tr>
                  <th>职责层</th>
                  <th>{{ learning.isVueFirst ? 'Vue 3 宏 / API' : 'Spring Boot 3 注解' }}</th>
                  <th>{{ learning.isVueFirst ? 'Spring Boot 3 注解' : 'Vue 3 宏 / API' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in coreAnnotationMap" :key="row.layer">
                  <td class="col-nowrap"><strong>{{ row.layer }}</strong></td>
                  <td><code>{{ learning.isVueFirst ? row.vueMacro : row.springAnno }}</code></td>
                  <td><code>{{ learning.isVueFirst ? row.springAnno : row.vueMacro }}</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.eng-page-stack {
  display: grid;
  gap: 1.25rem;
}

.sidebar-tip-card {
  margin-top: 0.9rem;
  padding: 0.75rem 0.85rem;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 0.82rem;
  color: var(--muted);
}

.sidebar-tip-card strong {
  display: block;
  color: var(--ink);
  margin-bottom: 0.25rem;
}

.sidebar-tip-card p {
  margin: 0;
}

.sub-panel {
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  min-width: 0;
}
</style>
