<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { glossaryItems } from '@/data/glossary'
import { filePairs, findProjectFile, projectFiles } from '@/data/projectFiles'
import { stackComparisons } from '@/data/stackComparisons'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { ContentStage, LearningDirection, LearningStageFilter } from '@/types/learning'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

type GuideTab = 'pairs' | 'explorer' | 'roadmap' | 'glossary'
const validTabs: GuideTab[] = ['pairs', 'explorer', 'roadmap', 'glossary']

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()
const selectedVueId = ref('fe-store')
const selectedSpringId = ref('be-controller')
const glossaryQuery = ref('')
const highlightFocus = ref(true)

const mode = computed<GuideTab>(() => {
  const q = typeof route.query.tab === 'string' ? (route.query.tab as GuideTab) : 'pairs'
  return validTabs.includes(q) ? q : 'pairs'
})

function setMode(next: GuideTab) {
  router.replace({ query: { ...route.query, tab: next } })
}

function selectPair(id: string) {
  router.replace({ query: { ...route.query, tab: 'pairs', pair: id } })
}

const currentPair = computed(() => {
  const qPair = typeof route.query.pair === 'string' ? route.query.pair : ''
  return filePairs.find(p => p.id === qPair) ?? filePairs[0]
})
const pairVueFile = computed(() => findProjectFile(currentPair.value.vueFileId))
const pairSpringFile = computed(() => findProjectFile(currentPair.value.springFileId))

const vueFiles = computed(() => projectFiles.filter(f => f.side === 'vue'))
const springFiles = computed(() => projectFiles.filter(f => f.side === 'spring'))
const pickedVueFile = computed(() => findProjectFile(selectedVueId.value))
const pickedSpringFile = computed(() => findProjectFile(selectedSpringId.value))

const filteredGlossary = computed(() => {
  const term = glossaryQuery.value.trim().toLowerCase()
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

function stageProgress(stage: ContentStage) {
  const allIds = [
    ...stackComparisons.filter(p => p.stage === stage).map(p => p.id),
    ...syntaxTopics.filter(t => t.stage === stage).map(t => t.id),
  ]
  const done = allIds.filter(id => learning.isCompleted(id)).length
  return { done, total: allIds.length }
}

const rolePresets: Array<{
  title: string
  desc: string
  direction: LearningDirection
  stage: LearningStageFilter
  targetRoute: string
}> = [
  {
    title: '我是前端 · 刚学 Java',
    desc: '从 JS/TS 映射到 Java 17 语法与 Spring MVC 路由，先跑通第一次联调',
    direction: 'vue-to-java',
    stage: 'L1',
    targetRoute: '/syntax',
  },
  {
    title: '我是前端 · 进阶全栈业务',
    desc: '聚焦 JPA 实体、@Transactional 事务、全局异常与 MockMvc 测试',
    direction: 'vue-to-java',
    stage: 'L2',
    targetRoute: '/compare',
  },
  {
    title: '我是后端 · 刚学 Vue / TS',
    desc: '从 Java 思维过渡到 Vue 3 <script setup>、TS 类型与 Vite 工程',
    direction: 'java-to-vue',
    stage: 'L1',
    targetRoute: '/compare',
  },
  {
    title: '全栈架构 · 并发、安全与性能',
    desc: '直击 JVM 多线程 vs EventLoop、Spring Security、N+1 查询与乐观锁',
    direction: 'vue-to-java',
    stage: 'L3',
    targetRoute: '/compare',
  },
]

function applyPreset(preset: (typeof rolePresets)[number]) {
  learning.setDirection(preset.direction)
  learning.setStageFilter(preset.stage)
  router.push(preset.targetRoute)
}
</script>

<template>
  <section class="card" aria-label="工程与源码对照">
    <div class="section-header">
      <div>
        <h2>工程与源码对照</h2>
        <p>直接读取当前仓库真实源码，或按角色/阶段规划学习路线与查询跨端术语。</p>
      </div>
      <div class="guide-tabs" role="tablist" aria-label="浏览模式">
        <button type="button" class="guide-tab" :aria-pressed="mode === 'pairs'" @click="setMode('pairs')">
          核心文件对照（{{ filePairs.length }} 组）
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'explorer'" @click="setMode('explorer')">
          工程浏览器（{{ projectFiles.length }}）
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'roadmap'" @click="setMode('roadmap')">
          学习路线与进度
        </button>
        <button type="button" class="guide-tab" :aria-pressed="mode === 'glossary'" @click="setMode('glossary')">
          术语互译词典（{{ glossaryItems.length }}）
        </button>
      </div>
    </div>

    <template v-if="mode === 'pairs'">
      <div class="pill-group" role="group" aria-label="选择对照主题">
        <button
          v-for="pair in filePairs"
          :key="pair.id"
          type="button"
          :aria-pressed="currentPair.id === pair.id"
          @click="selectPair(pair.id)"
        >
          {{ pair.title }}
        </button>
      </div>

      <div class="callout-note" style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 16rem;">
          <div>{{ currentPair.summary }}</div>
          <div
            v-if="learning.isVueFirst ? currentPair.springHint : currentPair.vueHint"
            style="margin-top: 0.35rem; font-size: 0.9rem; color: var(--green);"
          >
            <strong>初学者导读：</strong>{{ learning.isVueFirst ? currentPair.springHint : currentPair.vueHint }}
          </div>
        </div>
        <button type="button" :aria-pressed="highlightFocus" @click="highlightFocus = !highlightFocus">
          {{ highlightFocus ? '✓ 已高亮关键行' : '高亮关键行' }}
        </button>
      </div>

      <DualCodeCompare>
        <template #vue>
          <span style="font-size: 0.88rem; color: var(--muted);">{{ pairVueFile.role }}</span>
          <CodeBlock
            :source="pairVueFile.source"
            :language="pairVueFile.language"
            :title="pairVueFile.path"
            :active-line="highlightFocus ? currentPair.vueFocusLine : 0"
          />
        </template>
        <template #spring>
          <span style="font-size: 0.88rem; color: var(--muted);">{{ pairSpringFile.role }}</span>
          <CodeBlock
            :source="pairSpringFile.source"
            :language="pairSpringFile.language"
            :title="pairSpringFile.path"
            :active-line="highlightFocus ? currentPair.springFocusLine : 0"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else-if="mode === 'explorer'">
      <DualCodeCompare>
        <template #vue>
          <div class="explorer-selector">
            <label class="side-badge">
              Frontend 文件
              <select v-model="selectedVueId" style="flex: 1; min-width: 0;">
                <option v-for="file in vueFiles" :key="file.id" :value="file.id">
                  {{ file.path.replace('frontend/', '') }}
                </option>
              </select>
            </label>
            <p class="explorer-role">{{ pickedVueFile.role }}</p>
          </div>
          <CodeBlock
            :source="pickedVueFile.source"
            :language="pickedVueFile.language"
            :title="pickedVueFile.path"
          />
        </template>

        <template #spring>
          <div class="explorer-selector">
            <label class="side-badge">
              Backend 文件
              <select v-model="selectedSpringId" style="flex: 1; min-width: 0;">
                <option v-for="file in springFiles" :key="file.id" :value="file.id">
                  {{ file.path.replace('backend/src/main/java/learn/bridge/', '').replace('backend/', '') }}
                </option>
              </select>
            </label>
            <p class="explorer-role">{{ pickedSpringFile.role }}</p>
          </div>
          <CodeBlock
            :source="pickedSpringFile.source"
            :language="pickedSpringFile.language"
            :title="pickedSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else-if="mode === 'roadmap'">
      <div style="display: grid; gap: 1.35rem;">
        <div>
          <h3 style="margin: 0 0 0.65rem;">一键角色预设（自动配置视角与阶段）</h3>
          <div class="preset-grid">
            <button
              v-for="preset in rolePresets"
              :key="preset.title"
              type="button"
              class="preset-card"
              @click="applyPreset(preset)"
            >
              <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
                <strong>{{ preset.title }}</strong>
                <span class="stage-badge" :class="'stage-' + preset.stage">{{ preset.stage }}</span>
              </div>
              <span style="font-size: 0.86rem; color: var(--muted);">{{ preset.desc }}</span>
            </button>
          </div>
        </div>

        <div>
          <h3 style="margin: 0 0 0.65rem;">
            三阶段全栈进阶矩阵（当前视角：{{ learning.isVueFirst ? '前端转全栈 Vue → Java' : '后端转全栈 Java → Vue' }}）
          </h3>
          <div class="stage-grid">
            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L1' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L1">L1 入门过渡</span>
                <span style="font-size: 0.8rem; color: var(--muted);">
                  已掌握 {{ stageProgress('L1').done }} / {{ stageProgress('L1').total }}
                </span>
              </div>
              <strong>目标：跑通第一次前后端联调</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                {{ learning.isVueFirst
                  ? '对比 JS/TS 与 Java 基础语法，看懂 Spring Controller 路由与 DTO 绑定，在实验室发出第一条 POST 请求。'
                  : '对比 Java 与 JS/TS 基础语法，看懂 Vue 3 <script setup> 与 Vite 代理，在实验室观察前端状态更新。' }}
              </p>
              <div class="pill-group">
                <button type="button" @click="learning.setStageFilter('L1')">聚焦 L1</button>
                <RouterLink to="/syntax" @click="learning.setStageFilter('L1')">L1 语法卡</RouterLink>
                <RouterLink to="/compare" @click="learning.setStageFilter('L1')">类型与架构</RouterLink>
              </div>
            </div>

            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L2' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L2">L2 业务进阶</span>
                <span style="font-size: 0.8rem; color: var(--muted);">
                  已掌握 {{ stageProgress('L2').done }} / {{ stageProgress('L2').total }}
                </span>
              </div>
              <strong>目标：独立开发规范的 CRUD 模块</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                {{ learning.isVueFirst
                  ? '掌握 Stream / Optional、JPA @Entity 与 @Transactional、@RestControllerAdvice 全局异常及 MockMvc 测试。'
                  : '掌握 Pinia 状态管理、Vue Router 路由、TS 严格类型契约、PATCH 局部更新及 Vitest 组件测试。' }}
              </p>
              <div class="pill-group">
                <button type="button" @click="learning.setStageFilter('L2')">聚焦 L2</button>
                <RouterLink to="/compare" @click="learning.setStageFilter('L2')">状态与测试</RouterLink>
                <RouterLink to="/lab">PATCH 实操</RouterLink>
              </div>
            </div>

            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L3' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L3">L3 架构实战</span>
                <span style="font-size: 0.8rem; color: var(--muted);">
                  已掌握 {{ stageProgress('L3').done }} / {{ stageProgress('L3').total }}
                </span>
              </div>
              <strong>目标：应对高并发、安全与性能演进</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                深入理解 JVM 多线程/CompletableFuture vs EventLoop、Spring Security vs 路由守卫、N+1 查询与 @Version 乐观锁。
              </p>
              <div class="pill-group">
                <button type="button" @click="learning.setStageFilter('L3')">聚焦 L3</button>
                <RouterLink to="/compare" @click="learning.setStageFilter('L3')">L3 深度专题</RouterLink>
                <RouterLink to="/syntax" @click="learning.setStageFilter('L3')">并发与精度</RouterLink>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 style="margin: 0 0 0.5rem;">常见存量工程差异速查（Vue 2 vs Vue 3 / Vite vs Webpack）</h3>
          <table class="compare-table">
            <thead>
              <tr>
                <th>对比项</th>
                <th>现代方案（本仓库采用）</th>
                <th>存量老项目常见方案</th>
                <th>迁移与阅读建议</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Vue 组件写法</strong></td>
                <td>Vue 3 <code>&lt;script setup lang="ts"&gt;</code> + Composition API（ref / computed / Pinia）</td>
                <td>Vue 2 Options API（data / methods / computed + Vuex）</td>
                <td>Composition API 按逻辑聚合代码，不再受限于 this 上下文，TS 类型推断更自然。</td>
              </tr>
              <tr>
                <td><strong>构建工具</strong></td>
                <td>Vite（开发期原生 ESM 按需编译，生产期 Rollup 打包）</td>
                <td>Webpack（devServer 全量构建 bundle，loader / plugin 链）</td>
                <td>两者都通过 proxy 转发 /api 解决开发期跨域；Vite 启动与热更新速度通常快一个量级。</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3 style="margin: 0 0 0.5rem;">前后端常用工程与调试命令速查</h3>
          <table class="compare-table">
            <thead>
              <tr>
                <th>场景</th>
                <th>{{ learning.isVueFirst ? '前端 (npm / Vite / Vitest)' : '后端 (Maven / Spring Boot)' }}</th>
                <th>{{ learning.isVueFirst ? '后端 (Maven / Spring Boot)' : '前端 (npm / Vite / Vitest)' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="col-nowrap"><strong>安装与依赖树</strong></td>
                <td><code>{{ learning.isVueFirst ? 'npm ci && npm ls --depth=0' : 'mvn -f backend/pom.xml dependency:tree' }}</code></td>
                <td><code>{{ learning.isVueFirst ? 'mvn -f backend/pom.xml dependency:tree' : 'npm ci && npm ls --depth=0' }}</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>本地开发启动</strong></td>
                <td><code>{{ learning.isVueFirst ? 'npm --prefix frontend run dev' : 'mvn -f backend/pom.xml spring-boot:run' }}</code></td>
                <td><code>{{ learning.isVueFirst ? 'mvn -f backend/pom.xml spring-boot:run' : 'npm --prefix frontend run dev' }}</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>类型与自动化测试</strong></td>
                <td><code>{{ learning.isVueFirst ? 'npm run typecheck && npm run test' : 'mvn -f backend/pom.xml test' }}</code></td>
                <td><code>{{ learning.isVueFirst ? 'mvn -f backend/pom.xml test' : 'npm run typecheck && npm run test' }}</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>生产构建产物</strong></td>
                <td><code>{{ learning.isVueFirst ? 'npm run build  # → dist/' : 'mvn -f backend/pom.xml package  # → target/*.jar' }}</code></td>
                <td><code>{{ learning.isVueFirst ? 'mvn -f backend/pom.xml package  # → target/*.jar' : 'npm run build  # → dist/' }}</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>接口联调复现</strong></td>
                <td>Chrome DevTools → Network → Copy as cURL</td>
                <td><code>curl -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d '{"title":"测试"}'</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3 style="margin: 0 0 0.5rem;">新增一个全栈业务模块的 6 步标准清单</h3>
          <table class="compare-table">
            <thead>
              <tr>
                <th>顺序</th>
                <th>后端（Spring Boot）</th>
                <th>前端（Vue 3 + TS + Pinia）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="col-nowrap"><strong>1. 数据建模</strong></td>
                <td>定义 <code>@Entity</code>（含 <code>@Version</code>）与 <code>enum</code></td>
                <td>在 <code>src/types/</code> 定义对应的 TS <code>interface</code> 与联合类型</td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>2. 契约与校验</strong></td>
                <td>编写 <code>record</code> DTO + <code>@NotBlank</code> / <code>@Size</code></td>
                <td>同步 <code>CreateRequest</code> / <code>UpdateRequest</code> 类型与表单约束</td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>3. 数据访问与请求</strong></td>
                <td>声明继承 <code>JpaRepository</code> 的查询接口</td>
                <td>在 <code>src/api/</code> 封装 HTTP 方法并接入 <code>AbortSignal.timeout</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>4. 业务与状态层</strong></td>
                <td>在 <code>@Service</code> 编写 <code>@Transactional</code> 逻辑并转 DTO</td>
                <td>在 Pinia Store 维护 <code>tasks</code>、<code>pending</code>、<code>error</code> 与 <code>computed</code></td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>5. 路由与视图</strong></td>
                <td>在 <code>@RestController</code> 暴露 REST 路径与 <code>@Valid</code></td>
                <td>在 <code>router/index.ts</code> 注册页面并在 View 中绑定表单与列表</td>
              </tr>
              <tr>
                <td class="col-nowrap"><strong>6. 验证与部署</strong></td>
                <td>编写 MockMvc 测试并构建 Fat JAR / <code>Dockerfile</code></td>
                <td>运行 <code>vue-tsc</code> + Vitest，打包 <code>dist/</code> 并配 Nginx 代理</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <template v-else>
      <div style="display: grid; gap: 1rem;">
        <div class="pill-group" style="justify-content: space-between;">
          <input
            v-model="glossaryQuery"
            type="search"
            placeholder="搜索术语，如 DTO / IoC / Filter / CORS / @Transactional"
            style="min-width: 18rem; flex: 1;"
          >
          <span style="font-size: 0.85rem; color: var(--muted);">
            共 {{ filteredGlossary.length }} 组对照（受顶部阶段筛选影响）
          </span>
        </div>

        <table class="compare-table">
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
    </template>
  </section>
</template>

<style scoped>
.guide-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid var(--line);
  padding-bottom: 0.35rem;
  flex-wrap: wrap;
}

.guide-tab {
  border: none;
  border-bottom: 2px solid transparent;
  border-radius: 6px 6px 0 0;
  padding: 0.45rem 0.85rem;
  font-size: 0.92rem;
}

.guide-tab[aria-pressed="true"] {
  background: var(--green-soft);
  border-bottom-color: var(--green);
}

.explorer-selector {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.explorer-selector label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.explorer-role {
  margin: 0;
  font-size: 0.84rem;
  color: var(--muted);
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.preset-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  text-align: left;
  padding: 0.85rem 1rem;
  background: var(--surface);
}

@media (max-width: 720px) {
  .preset-grid {
    grid-template-columns: 1fr;
  }
}
</style>
