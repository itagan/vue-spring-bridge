<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { stackComparisons } from '@/data/stackComparisons'
import { beToFeQuestions, feToBeQuestions } from '@/data/startContent'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { ContentStage, LearningDirection, LearningStageFilter, QuizQuestion } from '@/types/learning'
import CodeBlock from '@/components/CodeBlock.vue'
import QuizCard from '@/components/QuizCard.vue'

interface AggregatedQuiz {
  topicId: string
  stage: ContentStage
  sourceTitle: string
  quiz: QuizQuestion
}

const router = useRouter()
const learning = useLearningStore()
const magicTab = ref<'fe-to-be' | 'be-to-fe'>(learning.isVueFirst ? 'fe-to-be' : 'be-to-fe')
const activeMagicIdx = ref(0)
const quizStage = ref<LearningStageFilter>('all')
const onlyUnpassedQuiz = ref(false)
const quizIndex = ref(0)

const activeQuestions = computed(() =>
  magicTab.value === 'fe-to-be' ? feToBeQuestions : beToFeQuestions,
)
const currentMagic = computed(
  () => activeQuestions.value[activeMagicIdx.value] ?? activeQuestions.value[0],
)

watch(
  () => learning.isVueFirst,
  (vueFirst) => {
    magicTab.value = vueFirst ? 'fe-to-be' : 'be-to-fe'
    activeMagicIdx.value = 0
  },
)

function switchMagicTab(next: 'fe-to-be' | 'be-to-fe') {
  magicTab.value = next
  activeMagicIdx.value = 0
}

const allQuizzes = computed<AggregatedQuiz[]>(() => [
  ...stackComparisons.map(p => ({
    topicId: p.id,
    stage: p.stage,
    sourceTitle: `专题 · ${p.title}`,
    quiz: p.quiz,
  })),
  ...syntaxTopics
    .filter((t): t is typeof t & { quiz: QuizQuestion } => Boolean(t.quiz))
    .map(t => ({
      topicId: t.id,
      stage: t.stage,
      sourceTitle: `语法 · ${t.title}`,
      quiz: t.quiz,
    })),
])

const stageQuizzes = computed(() =>
  quizStage.value === 'all'
    ? allQuizzes.value
    : allQuizzes.value.filter(q => q.stage === quizStage.value),
)

const filteredQuizzes = computed(() =>
  onlyUnpassedQuiz.value
    ? stageQuizzes.value.filter(q => !learning.quizPassedIds.includes(q.topicId))
    : stageQuizzes.value,
)

const passedQuizCount = computed(
  () => stageQuizzes.value.filter(q => learning.quizPassedIds.includes(q.topicId)).length,
)

const currentQuiz = computed(
  () => filteredQuizzes.value[quizIndex.value % Math.max(1, filteredQuizzes.value.length)] ?? null,
)

function setQuizStage(next: LearningStageFilter) {
  quizStage.value = next
  quizIndex.value = 0
}

function startPath(direction: LearningDirection, stage: ContentStage, routePath: string) {
  learning.setDirection(direction)
  learning.setStageFilter(stage)
  router.push(routePath)
}

function stageProgress(stage: ContentStage) {
  const ids = [
    ...stackComparisons.filter(p => p.stage === stage).map(p => p.id),
    ...syntaxTopics.filter(t => t.stage === stage).map(t => t.id),
  ]
  const done = ids.filter(id => learning.isCompleted(id)).length
  return { done, total: ids.length }
}
</script>

<template>
  <div style="display: grid; gap: 1.25rem;">
    <section class="card" aria-label="起步工作台">
      <div class="section-header">
        <div>
          <h2>选择你的全栈起点</h2>
          <p>无论你是前端转后端，还是后端转前端，先选定身份与阶段，再按图索骥。</p>
        </div>
        <div class="pill-group">
          <span v-for="st in (['L1', 'L2', 'L3'] as const)" :key="st" class="progress-pill">
            <span class="stage-badge" :class="'stage-' + st">{{ st }}</span>
            {{ stageProgress(st).done }}/{{ stageProgress(st).total }}
          </span>
          <button
            v-if="learning.totalCompletedCount > 0"
            type="button"
            class="btn-ghost"
            style="font-size: 0.8rem; padding: 0.3rem 0.6rem;"
            @click="learning.resetProgress()"
          >
            重置进度
          </button>
        </div>
      </div>

      <div class="dual-grid">
        <div class="role-box" :class="{ 'is-active-role': learning.isVueFirst }">
          <div class="side-badge">我是前端开发者 · 学习 Java & Spring Boot</div>
          <p class="role-desc">从 JS/TS 与 Vue 思维出发，对照理解强类型、Spring IoC、JPA 持久化与并发安全。</p>
          <div class="pill-group" style="margin-top: auto;">
            <button type="button" class="primary" @click="startPath('vue-to-java', 'L1', '/syntax')">
              L1 入门：基础语法
            </button>
            <button type="button" @click="startPath('vue-to-java', 'L2', '/compare')">
              L2 进阶：状态与接口
            </button>
            <button type="button" @click="startPath('vue-to-java', 'L3', '/compare')">
              L3 实战：并发与性能
            </button>
          </div>
        </div>

        <div class="role-box" :class="{ 'is-active-role': !learning.isVueFirst }">
          <div class="side-badge">我是后端开发者 · 学习 Vue 3 & TS 工程</div>
          <p class="role-desc">从 Java 与 Spring 经验出发，快速掌握组件响应式、Pinia 状态、TS 类型擦除与 Vite。</p>
          <div class="pill-group" style="margin-top: auto;">
            <button type="button" class="primary" @click="startPath('java-to-vue', 'L1', '/compare')">
              L1 入门：技术栈对照
            </button>
            <button type="button" @click="startPath('java-to-vue', 'L2', '/guide')">
              L2 进阶：真实源码
            </button>
            <button type="button" @click="startPath('java-to-vue', 'L3', '/lab')">
              L3 实战：请求链路
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="card" aria-label="初学者必解：框架黑魔法拆解">
      <div class="section-header">
        <div>
          <h3>初学者必解：跨端“黑魔法”拆解</h3>
          <p>点击左侧问题，一次聚焦一个核心机制（不再同时平铺大量代码块）。</p>
        </div>
        <div class="pill-group" role="tablist">
          <button
            type="button"
            :aria-pressed="magicTab === 'fe-to-be'"
            @click="switchMagicTab('fe-to-be')"
          >
            前端学后端必问 ({{ feToBeQuestions.length }})
          </button>
          <button
            type="button"
            :aria-pressed="magicTab === 'be-to-fe'"
            @click="switchMagicTab('be-to-fe')"
          >
            后端学前端必问 ({{ beToFeQuestions.length }})
          </button>
        </div>
      </div>

      <div class="magic-split">
        <div class="magic-index" role="tablist" aria-label="黑魔法问题列表">
          <button
            v-for="(item, idx) in activeQuestions"
            :key="item.id"
            type="button"
            class="sidebar-btn"
            :aria-pressed="activeMagicIdx === idx"
            @click="activeMagicIdx = idx"
          >
            <span>{{ item.q }}</span>
          </button>
        </div>

        <article class="magic-detail">
          <strong>{{ currentMagic.q }}</strong>
          <p class="magic-answer">{{ currentMagic.a }}</p>
          <CodeBlock :source="currentMagic.code" :language="currentMagic.lang" />
        </article>
      </div>
    </section>

    <section class="card" aria-label="分阶段能力闯关自测">
      <div class="section-header">
        <div>
          <h3>分阶段能力闯关自测（{{ passedQuizCount }} / {{ stageQuizzes.length }} 已通过）</h3>
          <p>汇总全站核心对比、语法陷阱与代码输出预测题，检验是否真正掌握。</p>
        </div>
        <div class="pill-group" role="group" aria-label="题目阶段筛选">
          <button
            v-for="st in (['all', 'L1', 'L2', 'L3'] as const)"
            :key="st"
            type="button"
            :aria-pressed="quizStage === st"
            @click="setQuizStage(st)"
          >
            {{ st === 'all' ? '全部' : st }}
          </button>
          <button
            type="button"
            :aria-pressed="onlyUnpassedQuiz"
            @click="onlyUnpassedQuiz = !onlyUnpassedQuiz; quizIndex = 0"
          >
            {{ onlyUnpassedQuiz ? '✓ 仅看未通过' : '只看未通过' }}
          </button>
        </div>
      </div>

      <template v-if="currentQuiz">
        <div class="pill-group" style="justify-content: space-between; margin-bottom: 0.5rem;">
          <span style="display: inline-flex; align-items: center; gap: 0.5rem;">
            <span class="stage-badge" :class="'stage-' + currentQuiz.stage">{{ currentQuiz.stage }}</span>
            <strong>{{ currentQuiz.sourceTitle }}</strong>
            <span style="font-size: 0.85rem; color: var(--muted);">
              （第 {{ (quizIndex % filteredQuizzes.length) + 1 }} / {{ filteredQuizzes.length }} 题）
            </span>
          </span>
          <div class="pill-group">
            <button
              type="button"
              class="btn-ghost"
              @click="quizIndex = (quizIndex - 1 + filteredQuizzes.length) % filteredQuizzes.length"
            >
              上一题
            </button>
            <button
              type="button"
              class="primary"
              @click="quizIndex = (quizIndex + 1) % filteredQuizzes.length"
            >
              下一题
            </button>
          </div>
        </div>
        <QuizCard :quiz="currentQuiz.quiz" :topic-id="currentQuiz.topicId" />
      </template>
      <p v-else class="callout-note">当前阶段的所有自测题已全部通过！</p>
    </section>
  </div>
</template>

<style scoped>
.role-box {
  padding: 1.1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.role-box.is-active-role {
  border-color: var(--green);
  background: color-mix(in srgb, var(--green-soft) 40%, var(--paper));
}

.role-desc {
  margin: 0;
  font-size: 0.92rem;
  color: var(--muted);
}

.magic-split {
  display: grid;
  grid-template-columns: 20rem minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.magic-index {
  display: grid;
  gap: 0.25rem;
}

.magic-detail {
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
}

.magic-answer {
  margin: 0;
  font-size: 0.92rem;
  color: var(--muted);
}

@media (max-width: 900px) {
  .magic-split {
    grid-template-columns: 1fr;
  }
}
</style>
