<script setup lang="ts">
import { computed } from 'vue'
import { engineeringTopics } from '@/data/engineeringTopics'
import { debugPlaybook } from '@/data/guideMeta'
import { filePairs, findLineNumber, findProjectFile } from '@/data/projectFiles'
import { stackComparisons } from '@/data/stackComparisons'
import { beToFeQuestions, feToBeQuestions } from '@/data/startContent'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import { canRunInSandbox } from '@/utils/codeRunner'
import type { LessonBlock } from '@/types/learning'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import EngineeringTreeCompare from '@/components/EngineeringTreeCompare.vue'
import InlineCodeRunner from '@/components/InlineCodeRunner.vue'
import QuizCard from '@/components/QuizCard.vue'

const props = defineProps<{
  block: LessonBlock
}>()

const learning = useLearningStore()

const syntaxItem = computed(() => {
  const blk = props.block
  return blk.type === 'syntax' ? syntaxTopics.find(t => t.title === blk.title) ?? null : null
})

const pillarItem = computed(() => {
  const blk = props.block
  return blk.type === 'pillar' ? stackComparisons.find(p => p.id === blk.id) ?? null : null
})

const pairItem = computed(() => {
  const blk = props.block
  if (blk.type !== 'pair') return null
  const pair = filePairs.find(p => p.id === blk.id)
  if (!pair) return null
  const vueFile = findProjectFile(pair.vueFileId)
  const springFile = findProjectFile(pair.springFileId)
  return {
    pair,
    vueFile,
    springFile,
    vueLine: findLineNumber(vueFile.source, pair.vueFocusMarker),
    springLine: findLineNumber(springFile.source, pair.springFocusMarker),
  }
})

const engItem = computed(() => {
  const blk = props.block
  return blk.type === 'eng' ? engineeringTopics.find(e => e.id === blk.id) ?? null : null
})

const magicItem = computed(() => {
  const blk = props.block
  if (blk.type !== 'magic') return null
  return [...feToBeQuestions, ...beToFeQuestions].find(q => q.id === blk.id) ?? null
})
const blockFocusNote = computed(() => {
  const blk = props.block
  if ('focusNote' in blk && blk.focusNote) return blk.focusNote
  if (syntaxItem.value) {
    return learning.isVueFirst ? syntaxItem.value.feToBeTip : syntaxItem.value.beToFeTip
  }
  return undefined
})
</script>

<template>
  <!-- 1. 语法对照块 -->
  <section v-if="syntaxItem" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">语法对照</span>
        <h4>{{ syntaxItem.title }}</h4>
        <p class="block-sub">场景：{{ syntaxItem.scenario }}</p>
      </div>
      <RouterLink
        class="btn-link-sm"
        :to="{ path: '/syntax', query: { topic: syntaxItem.id } }"
      >
        卡片详情 →
      </RouterLink>
    </div>

    <div v-if="blockFocusNote" class="focus-callout">
      <strong>🎯 {{ learning.isVueFirst ? '前端 → 后端专属视角：' : '后端 → 前端专属视角：' }}</strong>{{ blockFocusNote }}
    </div>

    <DualCodeCompare>
      <template #vue>
        <CodeBlock
          :source="syntaxItem.tsCode"
          language="typescript"
          title="TypeScript / Vue"
        />
      </template>
      <template #spring>
        <CodeBlock
          :source="syntaxItem.javaCode"
          language="java"
          title="Java 17 / Spring"
        />
      </template>
    </DualCodeCompare>

    <InlineCodeRunner
      v-if="canRunInSandbox(syntaxItem.jsCode, syntaxItem.group)"
      :initial-code="syntaxItem.jsCode"
      :java-code="syntaxItem.javaCode"
      :expected-java-output="syntaxItem.result"
    />

    <div class="callout-note">
      <strong>核心差异：</strong>{{ syntaxItem.note }}
      <span v-if=" !learning.isVueFirst && syntaxItem.tsNote"> · {{ syntaxItem.tsNote }}</span>
    </div>
    <div v-if="syntaxItem.why" class="callout-warn">
      <strong>底层设计原因：</strong>{{ syntaxItem.why }}
    </div>

    <QuizCard
      v-if="syntaxItem.quiz"
      :quiz="syntaxItem.quiz"
      :topic-id="syntaxItem.id"
    />
  </section>

  <!-- 2. 核心架构专题块 -->
  <section v-else-if="pillarItem" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">深度体系对比</span>
        <h4>{{ pillarItem.title.replace(/^\d+\.\s*/, '') }}</h4>
        <p class="block-sub">{{ pillarItem.subtitle }}</p>
      </div>
      <RouterLink
        class="btn-link-sm"
        :to="{ path: '/compare', query: { pillar: pillarItem.id } }"
      >
        完整专题 →
      </RouterLink>
    </div>

    <p class="block-summary">{{ pillarItem.summary }}</p>
    <div v-if="blockFocusNote" class="focus-callout">
      <strong>🎯 {{ learning.isVueFirst ? '前端 → 后端专属视角：' : '后端 → 前端专属视角：' }}</strong>{{ blockFocusNote }}
    </div>

    <div class="table-scroll">
      <table class="compare-table">
        <thead>
          <tr>
            <th>维度</th>
            <th>{{ learning.isVueFirst ? '你熟悉的 Vue / TS' : '你熟悉的 Java / Spring' }}</th>
            <th>{{ learning.isVueFirst ? '对应的 Java / Spring' : '对应的 Vue / TS' }}</th>
            <th>迁移要点</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pillarItem.rows" :key="row.dimension">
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
        <CodeBlock :source="pillarItem.vueCode" language="typescript" :title="pillarItem.vueCodeTitle" />
      </template>
      <template #spring>
        <CodeBlock :source="pillarItem.springCode" language="java" :title="pillarItem.springCodeTitle" />
      </template>
    </DualCodeCompare>

    <div v-if="pillarItem.pitfalls.length" class="callout-warn">
      <strong>初学者高频踩坑：</strong>
      <ul class="compact-list">
        <li v-for="(tip, idx) in pillarItem.pitfalls" :key="idx">{{ tip }}</li>
      </ul>
    </div>

    <QuizCard :quiz="pillarItem.quiz" :topic-id="pillarItem.id" />
  </section>

  <!-- 3. 仓库真实源码对照块 -->
  <section v-else-if="pairItem" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">本仓库真实源码</span>
        <h4>{{ pairItem.pair.title }}</h4>
        <p class="block-sub">{{ pairItem.pair.summary }}</p>
      </div>
      <RouterLink
        class="btn-link-sm"
        :to="{ path: '/guide', query: { tab: 'pairs', pair: pairItem.pair.id } }"
      >
        在源码工作台打开 →
      </RouterLink>
    </div>

    <div
      v-if="learning.isVueFirst ? pairItem.pair.springHint : pairItem.pair.vueHint"
      class="callout-note"
      style="margin-top: 0; margin-bottom: 0.65rem;"
    >
      <strong>阅读指引：</strong>{{ learning.isVueFirst ? pairItem.pair.springHint : pairItem.pair.vueHint }}
    </div>

    <DualCodeCompare>
      <template #vue>
        <CodeBlock
          :source="pairItem.vueFile.source"
          :language="pairItem.vueFile.language"
          :title="pairItem.vueFile.path"
          :active-line="pairItem.vueLine"
        />
      </template>
      <template #spring>
        <CodeBlock
          :source="pairItem.springFile.source"
          :language="pairItem.springFile.language"
          :title="pairItem.springFile.path"
          :active-line="pairItem.springLine"
        />
      </template>
    </DualCodeCompare>
  </section>

  <!-- 4. 工程化专题块 -->
  <section v-else-if="engItem" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">工程化对位</span>
        <h4>{{ engItem.icon }} {{ engItem.title.replace(/^\d+\.\s*/, '') }}</h4>
        <p class="block-sub">{{ engItem.subtitle }}</p>
      </div>
      <RouterLink
        class="btn-link-sm"
        :to="{ path: '/engineering', query: { topic: engItem.id } }"
      >
        工程化全景 →
      </RouterLink>
    </div>

    <p class="block-summary">{{ engItem.summary }}</p>
    <div v-if="blockFocusNote" class="focus-callout">
      <strong>🎯 {{ learning.isVueFirst ? '前端 → 后端专属视角：' : '后端 → 前端专属视角：' }}</strong>{{ blockFocusNote }}
    </div>

    <div class="table-scroll">
      <table class="compare-table">
        <thead>
          <tr>
            <th>维度</th>
            <th>{{ learning.isVueFirst ? 'Vue / Vite 工程' : 'Spring / Maven 工程' }}</th>
            <th>{{ learning.isVueFirst ? 'Spring / Maven 工程' : 'Vue / Vite 工程' }}</th>
            <th>核心认知</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in engItem.rows" :key="row.dimension">
            <td class="col-nowrap"><strong>{{ row.dimension }}</strong></td>
            <td>{{ learning.isVueFirst ? row.vueSide : row.springSide }}</td>
            <td>{{ learning.isVueFirst ? row.springSide : row.vueSide }}</td>
            <td>{{ row.takeaway }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <DualCodeCompare v-if="engItem.vueCode && engItem.springCode">
      <template #vue>
        <CodeBlock
          :source="engItem.vueCode.code"
          :language="engItem.vueCode.lang"
          :title="engItem.vueCode.title"
        />
      </template>
      <template #spring>
        <CodeBlock
          :source="engItem.springCode.code"
          :language="engItem.springCode.lang"
          :title="engItem.springCode.title"
        />
      </template>
    </DualCodeCompare>

    <div v-if="engItem.pitfalls?.length" class="callout-warn">
      <strong>工程避坑提示：</strong>
      <ul class="compact-list">
        <li v-for="(tip, idx) in engItem.pitfalls" :key="idx">{{ tip }}</li>
      </ul>
    </div>
  </section>

  <!-- 5. 黑魔法问答拆解块 -->
  <section v-else-if="magicItem" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">框架机制拆解</span>
        <h4>{{ magicItem.q.replace(/^\d+\.\s*/, '') }}</h4>
      </div>
    </div>
    <p class="block-summary">{{ magicItem.a }}</p>
    <CodeBlock :source="magicItem.code" :language="magicItem.lang" />
  </section>

  <!-- 6. 交互式双工程目录树 -->
  <section v-else-if="block.type === 'tree'" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">交互式目录映射</span>
        <h4>Vue 工程目录 ↔ Spring Boot 工程目录</h4>
      </div>
    </div>
    <EngineeringTreeCompare />
  </section>

  <!-- 7. 链路实验室实操任务单 -->
  <section v-else-if="block.type === 'lab'" class="lesson-block lab-action-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">动手实操任务</span>
        <h4>前往「链路实验室」完成 3 分钟互动实验</h4>
      </div>
      <RouterLink class="nav-link primary-link" to="/lab">
        打开链路实验室 →
      </RouterLink>
    </div>
    <ol class="lab-steps-list">
      <li v-for="(step, idx) in block.steps" :key="idx">{{ step }}</li>
    </ol>
  </section>

  <!-- 8. 常见报错排障手册 -->
  <section v-else-if="block.type === 'playbook'" class="lesson-block">
    <div class="lesson-block-head">
      <div>
        <span class="block-kind-tag">联调排障速查</span>
        <h4>前后端联调高频报错定位表</h4>
      </div>
    </div>
    <div class="table-scroll">
      <table class="compare-table">
        <thead>
          <tr>
            <th>状态码 / 现象</th>
            <th>根因定位</th>
            <th>标准修复动作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in debugPlaybook" :key="item.code">
            <td class="col-nowrap"><code>{{ item.code }}</code></td>
            <td>{{ item.cause }}</td>
            <td>{{ item.fix }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.lesson-block {
  padding: 1.15rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 45%, var(--paper));
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.lab-action-block {
  border-color: var(--green-border);
  background: color-mix(in srgb, var(--green-soft) 35%, var(--paper));
}

.lesson-block-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.lesson-block-head h4 {
  margin: 0.2rem 0 0;
  font-size: 1.1rem;
}

.block-kind-tag {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--green);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.block-sub {
  margin: 0.15rem 0 0;
  font-size: 0.86rem;
  color: var(--muted);
}

.block-summary {
  margin: 0;
  font-size: 0.94rem;
}

.focus-callout {
  padding: 0.65rem 0.9rem;
  border-radius: 9px;
  border-left: 3px solid var(--green);
  background: color-mix(in srgb, var(--green-soft) 45%, var(--paper));
  font-size: 0.89rem;
}

.btn-link-sm {
  font-size: 0.82rem;
  text-decoration: none;
  padding: 0.3rem 0.65rem;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: var(--paper);
  white-space: nowrap;
}

.btn-link-sm:hover {
  border-color: var(--green);
}

.primary-link {
  background: var(--green);
  border-color: var(--green);
  color: #ffffff;
  font-weight: 600;
}

:root[data-theme="dark"] .primary-link {
  color: #0b1812;
}

.compact-list,
.lab-steps-list {
  margin: 0.35rem 0 0;
  padding-left: 1.25rem;
  display: grid;
  gap: 0.35rem;
}
</style>
