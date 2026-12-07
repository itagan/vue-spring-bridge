<script setup lang="ts">
import { computed, ref } from 'vue'
import { springTreeNodes, vueTreeNodes } from '@/data/engineeringTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import type { EngTreeNode } from '@/types/learning'

const learning = useLearningStore()
const activeTags = ref<string[]>(['manifest'])

const tagLabels: Record<string, string> = {
  manifest: '依赖与脚本清单',
  lock: '版本锁定机制',
  config: '工程与代理配置',
  compiler: '编译与类型规则',
  env: '多环境变量',
  entry: '应用启动入口',
  'src-root': '业务源码根目录',
  routing: '路由分发层',
  presentation: '视图 / 控制器入口',
  'service-state': '状态与核心业务层',
  'data-io': '数据访问与网络 I/O',
  'global-handler': '全局异常与请求拦截',
  contract: '数据模型与 DTO 契约',
  tests: '自动化测试套件',
  'deps-cache': '第三方依赖存放处',
  artifact: '生产构建产物',
}

function selectNode(node: EngTreeNode) {
  if (node.match?.length) {
    activeTags.value = [...node.match]
  }
}

function isMatched(node: EngTreeNode): boolean {
  if (!node.match?.length) return false
  return node.match.some(tag => activeTags.value.includes(tag))
}

const activeTitle = computed(() =>
  activeTags.value.map(t => tagLabels[t] ?? t).join(' + '),
)

const matchedVue = computed(() => vueTreeNodes.filter(n => isMatched(n)))
const matchedSpring = computed(() => springTreeNodes.filter(n => isMatched(n)))

function iconFor(kind: EngTreeNode['kind']) {
  if (kind === 'dir') return '📂'
  if (kind === 'external') return '📦'
  return '📄'
}

/**
 * Splits file paths after '/' or '&' so <wbr> lets long paths wrap cleanly at directory boundaries
 * instead of stranding single trailing characters.
 */
function pathSegments(name: string): string[] {
  return name.split(/(?<=[/& ])/g).filter(Boolean)
}
</script>

<template>
  <div class="tree-compare-wrap">
    <div class="tree-match-banner" aria-live="polite">
      <div class="tree-match-title">
        <span class="stage-badge stage-L1">双向联动</span>
        <strong>{{ activeTitle }}</strong>
        <span class="muted-inline">（点击下方任一侧文件，对岸等价角色将同步高亮）</span>
      </div>
      <div class="tree-match-pair">
        <div class="match-side-row">
          <span class="side-badge">{{ learning.isVueFirst ? 'Vue 3 侧：' : 'Spring Boot 侧：' }}</span>
          <span
            v-for="n in (learning.isVueFirst ? matchedVue : matchedSpring)"
            :key="n.name"
            class="match-chip"
          >
            <code>{{ n.name }}</code>（{{ n.note }}）
          </span>
        </div>
        <div class="match-side-row">
          <span class="side-badge">{{ learning.isVueFirst ? 'Spring Boot 对位：' : 'Vue 3 对位：' }}</span>
          <span
            v-for="n in (learning.isVueFirst ? matchedSpring : matchedVue)"
            :key="n.name"
            class="match-chip"
          >
            <code>{{ n.name }}</code>（{{ n.note }}）
          </span>
        </div>
      </div>
    </div>

    <DualCodeCompare>
      <template #vue>
        <div class="tree-panel">
          <div class="tree-panel-header">Frontend · Vue 3 + TypeScript + Vite</div>
          <ul class="tree-list" aria-label="前端工程目录树">
            <li v-for="node in vueTreeNodes" :key="node.name + node.depth" class="tree-li">
              <button
                type="button"
                class="tree-node-btn"
                :class="{
                  'is-matched': isMatched(node),
                  'is-static': !node.match?.length,
                }"
                :style="{ paddingLeft: `${0.6 + node.depth * 1.05}rem` }"
                :disabled="!node.match?.length"
                @click="selectNode(node)"
              >
                <span class="tree-node-name">
                  <span aria-hidden="true">{{ iconFor(node.kind) }}</span>
                  <code><template v-for="(seg, sIdx) in pathSegments(node.name)" :key="sIdx">{{ seg }}<wbr></template></code>
                </span>
                <span class="tree-node-note">{{ node.note }}</span>
              </button>
            </li>
          </ul>
        </div>
      </template>

      <template #spring>
        <div class="tree-panel">
          <div class="tree-panel-header">Backend · Java 17 + Spring Boot + Maven</div>
          <ul class="tree-list" aria-label="后端工程目录树">
            <li v-for="node in springTreeNodes" :key="node.name + node.depth" class="tree-li">
              <button
                type="button"
                class="tree-node-btn"
                :class="{
                  'is-matched': isMatched(node),
                  'is-static': !node.match?.length,
                }"
                :style="{ paddingLeft: `${0.6 + node.depth * 1.05}rem` }"
                :disabled="!node.match?.length"
                @click="selectNode(node)"
              >
                <span class="tree-node-name">
                  <span aria-hidden="true">{{ iconFor(node.kind) }}</span>
                  <code><template v-for="(seg, sIdx) in pathSegments(node.name)" :key="sIdx">{{ seg }}<wbr></template></code>
                </span>
                <span class="tree-node-note">{{ node.note }}</span>
              </button>
            </li>
          </ul>
        </div>
      </template>
    </DualCodeCompare>
  </div>
</template>

<style scoped>
.tree-compare-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}

.tree-match-banner {
  padding: 0.85rem 1rem;
  border-radius: 12px;
  border: 1px solid var(--green-border);
  background: color-mix(in srgb, var(--green-soft) 45%, var(--paper));
  display: grid;
  gap: 0.45rem;
}

.tree-match-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.muted-inline {
  font-size: 0.82rem;
  color: var(--muted);
}

.tree-match-pair {
  display: grid;
  gap: 0.35rem;
  font-size: 0.87rem;
}

.match-side-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem;
}

.match-chip {
  display: inline;
}

.tree-panel {
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
  min-width: 0;
}

.tree-panel-header {
  padding: 0.55rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 700;
  border-bottom: 1px solid var(--line);
  background: var(--paper);
  color: var(--muted);
}

.tree-list {
  list-style: none;
  margin: 0;
  padding: 0.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.tree-li {
  min-width: 0;
}

.tree-node-btn {
  width: 100%;
  min-width: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 0.42rem 0.65rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.14rem;
  text-align: left;
}

.tree-node-btn.is-static:disabled {
  opacity: 0.85;
  cursor: default;
}

.tree-node-btn.is-matched {
  background: var(--green-soft);
  border-color: var(--green-border);
  color: var(--ink);
}

.tree-node-name {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
  max-width: 100%;
  word-break: normal;
  overflow-wrap: break-word;
}

.tree-node-note {
  font-size: 0.77rem;
  line-height: 1.4;
  color: var(--muted);
  padding-left: 1.35rem;
  max-width: 100%;
  white-space: normal;
}
</style>
