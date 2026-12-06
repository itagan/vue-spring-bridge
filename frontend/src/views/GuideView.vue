<script setup lang="ts">
import { computed, ref } from 'vue'
import { filePairs, findProjectFile, projectFiles } from '@/data/projectFiles'
import { useLearningStore } from '@/stores/useLearningStore'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

const learning = useLearningStore()
const mode = ref<'pairs' | 'explorer' | 'roadmap'>('pairs')
const activePairId = ref(filePairs[0].id)
const selectedVueId = ref('fe-store')
const selectedSpringId = ref('be-controller')

const currentPair = computed(
  () => filePairs.find(p => p.id === activePairId.value) ?? filePairs[0],
)
const pairVueFile = computed(() => findProjectFile(currentPair.value.vueFileId))
const pairSpringFile = computed(() => findProjectFile(currentPair.value.springFileId))

const vueFiles = computed(() => projectFiles.filter(f => f.side === 'vue'))
const springFiles = computed(() => projectFiles.filter(f => f.side === 'spring'))
const pickedVueFile = computed(() => findProjectFile(selectedVueId.value))
const pickedSpringFile = computed(() => findProjectFile(selectedSpringId.value))
</script>

<template>
  <section class="card" aria-label="工程与源码对照">
    <div class="section-header">
      <div>
        <h2>工程与源码对照</h2>
        <p>直接读取当前仓库的真实 TypeScript / Vue 与 Java / Spring Boot 源码进行并排对比。</p>
      </div>
      <div class="pill-group" role="group" aria-label="浏览模式">
        <button type="button" :aria-pressed="mode === 'pairs'" @click="mode = 'pairs'">
          核心文件对照（{{ filePairs.length }} 组）
        </button>
        <button type="button" :aria-pressed="mode === 'explorer'" @click="mode = 'explorer'">
          完整工程浏览器（{{ projectFiles.length }} 个文件）
        </button>
        <button type="button" :aria-pressed="mode === 'roadmap'" @click="mode = 'roadmap'">
          从零路线与工程速查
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
          @click="activePairId = pair.id"
        >
          {{ pair.title }}
        </button>
      </div>

      <p class="callout-note">{{ currentPair.summary }}</p>

      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">{{ pairVueFile.path }}</span>
          <span style="font-size: 0.85rem; color: var(--muted);">{{ pairVueFile.role }}</span>
          <CodeBlock
            :source="pairVueFile.source"
            :language="pairVueFile.language"
            :title="pairVueFile.path"
          />
        </template>
        <template #spring>
          <span class="side-badge">{{ pairSpringFile.path }}</span>
          <span style="font-size: 0.85rem; color: var(--muted);">{{ pairSpringFile.role }}</span>
          <CodeBlock
            :source="pairSpringFile.source"
            :language="pairSpringFile.language"
            :title="pairSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else-if="mode === 'explorer'">
      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">Frontend 工程目录（Vue 3 + TS + Pinia + Vitest）</span>
          <div class="pill-group">
            <button
              v-for="file in vueFiles"
              :key="file.id"
              type="button"
              :aria-pressed="selectedVueId === file.id"
              @click="selectedVueId = file.id"
            >
              {{ file.path.split('/').slice(-2).join('/') }}
            </button>
          </div>
          <p class="callout-note" style="margin-top: 0.4rem;">
            <strong>{{ pickedVueFile.path }}</strong> — {{ pickedVueFile.role }}
          </p>
          <CodeBlock
            :source="pickedVueFile.source"
            :language="pickedVueFile.language"
            :title="pickedVueFile.path"
          />
        </template>

        <template #spring>
          <span class="side-badge">Backend 工程目录（Spring Boot + JPA + H2 + MockMvc）</span>
          <div class="pill-group">
            <button
              v-for="file in springFiles"
              :key="file.id"
              type="button"
              :aria-pressed="selectedSpringId === file.id"
              @click="selectedSpringId = file.id"
            >
              {{ file.path.split('/').at(-1) }}
            </button>
          </div>
          <p class="callout-note" style="margin-top: 0.4rem;">
            <strong>{{ pickedSpringFile.path }}</strong> — {{ pickedSpringFile.role }}
          </p>
          <CodeBlock
            :source="pickedSpringFile.source"
            :language="pickedSpringFile.language"
            :title="pickedSpringFile.path"
          />
        </template>
      </DualCodeCompare>
    </template>

    <template v-else>
      <div style="display: grid; gap: 1.25rem;">
        <div>
          <h3 style="margin: 0 0 0.65rem;">
            三阶段全栈进阶矩阵（当前视角：{{ learning.isVueFirst ? '前端转全栈 Vue → Java' : '后端转全栈 Java → Vue' }}）
          </h3>
          <div class="stage-grid">
            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L1' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L1">L1 入门过渡</span>
                <button type="button" @click="learning.setStageFilter('L1')">聚焦 L1</button>
              </div>
              <strong>目标：跑通第一次前后端联调</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                {{ learning.isVueFirst
                  ? '对比 JS/TS 与 Java 基础语法，看懂 Spring Controller 路由与 DTO 绑定，在实验室发出第一条 POST 请求。'
                  : '对比 Java 与 JS/TS 基础语法，看懂 Vue 3 <script setup> 与 Vite 代理，在实验室观察前端状态更新。' }}
              </p>
              <div class="pill-group">
                <RouterLink to="/syntax" @click="learning.setStageFilter('L1')">L1 语法卡</RouterLink>
                <RouterLink to="/compare" @click="learning.setStageFilter('L1')">类型与架构</RouterLink>
              </div>
            </div>

            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L2' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L2">L2 业务进阶</span>
                <button type="button" @click="learning.setStageFilter('L2')">聚焦 L2</button>
              </div>
              <strong>目标：独立开发规范的 CRUD 模块</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                {{ learning.isVueFirst
                  ? '掌握 Stream / Optional、JPA @Entity 与 @Transactional、@RestControllerAdvice 全局异常及 MockMvc 测试。'
                  : '掌握 Pinia 状态管理、Vue Router 路由、TS 严格类型契约、PATCH 局部更新及 Vitest 组件测试。' }}
              </p>
              <div class="pill-group">
                <RouterLink to="/compare" @click="learning.setStageFilter('L2')">状态与测试</RouterLink>
                <RouterLink to="/lab">PATCH 实操</RouterLink>
              </div>
            </div>

            <div class="stage-card" :class="{ 'is-current': learning.stageFilter === 'L3' }">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="stage-badge stage-L3">L3 架构实战</span>
                <button type="button" @click="learning.setStageFilter('L3')">聚焦 L3</button>
              </div>
              <strong>目标：应对高并发、安全与性能演进</strong>
              <p style="margin: 0; font-size: 0.9rem; color: var(--muted);">
                深入理解 JVM 多线程/CompletableFuture vs EventLoop、Spring Security vs 路由守卫、N+1 查询与 @Version 乐观锁。
              </p>
              <div class="pill-group">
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
      </div>
    </template>
  </section>
</template>

<style scoped>
.roadmap-list {
  margin: 0;
  padding-left: 1.25rem;
  display: grid;
  gap: 0.75rem;
}

.roadmap-list p {
  margin: 0.2rem 0 0.3rem;
  color: var(--muted);
}
</style>
