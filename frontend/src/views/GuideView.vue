<script setup lang="ts">
import { computed, ref } from 'vue'
import { filePairs, findProjectFile, projectFiles } from '@/data/projectFiles'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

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
          <h3 style="margin: 0 0 0.5rem;">四步走通全栈学习路线</h3>
          <ol class="roadmap-list">
            <li>
              <strong>第一步：建立语言映射（JS/TS ↔ Java 17）</strong>
              <p>先从变量、集合、Stream 与 Optional、异步 Promise 与 CompletableFuture 开始消除语法陌生感。</p>
              <RouterLink to="/syntax">前往「语法与类型速查」→</RouterLink>
            </li>
            <li>
              <strong>第二步：理解七大架构与心智差异</strong>
              <p>重点对比事件循环 vs 多线程、编译期类型擦除 vs 运行时注解校验、Pinia vs JPA 事务、认证鉴权与测试策略。</p>
              <RouterLink to="/compare">前往「技术栈深度对比」→</RouterLink>
            </li>
            <li>
              <strong>第三步：对照真实工程目录与契约</strong>
              <p>切回本页「核心文件对照」，把 TS Interface ↔ Java Record、Pinia Store ↔ Spring Service 一一对应起来。</p>
            </li>
            <li>
              <strong>第四步：在实验室发送真实请求</strong>
              <p>点击 6 阶段请求链路图，亲手触发 201 创建、PATCH 局部更新、400 校验失败与 404 异常。</p>
              <RouterLink to="/lab">前往「业务链路实验室」→</RouterLink>
            </li>
          </ol>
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
