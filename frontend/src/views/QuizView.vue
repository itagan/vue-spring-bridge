<script setup lang="ts">
import { computed, ref } from 'vue'
import { stackComparisons } from '@/data/stackComparisons'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { ContentStage, LearningStageFilter, QuizQuestion } from '@/types/learning'
import QuizCard from '@/components/QuizCard.vue'

interface AggregatedQuiz {
  topicId: string
  stage: ContentStage
  sourceTitle: string
  jumpTo: { path: string; query: Record<string, string> }
  quiz: QuizQuestion
}

const learning = useLearningStore()
const quizStage = ref<LearningStageFilter>('all')
const onlyUnpassed = ref(false)
const quizIndex = ref(0)

const allQuizzes = computed<AggregatedQuiz[]>(() => [
  ...stackComparisons.map(p => ({
    topicId: p.id,
    stage: p.stage,
    sourceTitle: `架构专题 · ${p.title}`,
    jumpTo: { path: '/compare', query: { pillar: p.id } },
    quiz: p.quiz,
  })),
  ...syntaxTopics
    .filter((t): t is typeof t & { quiz: QuizQuestion } => Boolean(t.quiz))
    .map(t => ({
      topicId: t.id,
      stage: t.stage,
      sourceTitle: `语法细节 · ${t.title}`,
      jumpTo: { path: '/syntax', query: { topic: t.id } },
      quiz: t.quiz,
    })),
])

const stageQuizzes = computed(() =>
  quizStage.value === 'all'
    ? allQuizzes.value
    : allQuizzes.value.filter(q => q.stage === quizStage.value),
)

const filteredQuizzes = computed(() =>
  onlyUnpassed.value
    ? stageQuizzes.value.filter(q => !learning.quizPassedIds.includes(q.topicId))
    : stageQuizzes.value,
)

const passedCount = computed(
  () => stageQuizzes.value.filter(q => learning.quizPassedIds.includes(q.topicId)).length,
)

const currentQuiz = computed(
  () => filteredQuizzes.value[quizIndex.value % Math.max(1, filteredQuizzes.value.length)] ?? null,
)

function setQuizStage(next: LearningStageFilter) {
  quizStage.value = next
  quizIndex.value = 0
}
</script>

<template>
  <section class="card" aria-label="全栈能力闯关题库">
    <div class="section-header">
      <div>
        <h2>全栈闯关自测（已通过 {{ passedCount }} / {{ stageQuizzes.length }} 题）</h2>
        <p>检验你对跨端类型差异、并发安全、空值陷阱与工程机制是否真正吃透。</p>
      </div>

      <div class="pill-group" role="group" aria-label="阶段与状态筛选">
        <div class="subview-switch" role="navigation" aria-label="实验与测验切换">
          <RouterLink to="/lab" class="subview-pill">🔬 链路实验</RouterLink>
          <RouterLink to="/quiz" class="subview-pill is-active">🎯 闯关测验</RouterLink>
        </div>
        <button
          v-for="st in (['all', 'L1', 'L2', 'L3'] as const)"
          :key="st"
          type="button"
          :aria-pressed="quizStage === st"
          @click="setQuizStage(st)"
        >
          {{ st === 'all' ? '全部阶段' : st }}
        </button>
        <button
          type="button"
          :aria-pressed="onlyUnpassed"
          @click="onlyUnpassed = !onlyUnpassed; quizIndex = 0"
        >
          {{ onlyUnpassed ? '✓ 仅看未通过' : '只看未通过' }}
        </button>
      </div>
    </div>

    <template v-if="currentQuiz">
      <div class="quiz-nav-bar">
        <div class="pill-group">
          <span class="stage-badge" :class="'stage-' + currentQuiz.stage">{{ currentQuiz.stage }}</span>
          <strong>{{ currentQuiz.sourceTitle }}</strong>
          <span class="muted-text">
            （第 {{ (quizIndex % filteredQuizzes.length) + 1 }} / {{ filteredQuizzes.length }} 题）
          </span>
          <RouterLink class="detail-link" :to="currentQuiz.jumpTo">
            回看对应知识点 →
          </RouterLink>
        </div>

        <div class="pill-group">
          <button
            type="button"
            @click="quizIndex = (quizIndex - 1 + filteredQuizzes.length) % filteredQuizzes.length"
          >
            ← 上一题
          </button>
          <button
            type="button"
            class="primary"
            @click="quizIndex = (quizIndex + 1) % filteredQuizzes.length"
          >
            下一题 →
          </button>
        </div>
      </div>

      <QuizCard :quiz="currentQuiz.quiz" :topic-id="currentQuiz.topicId" />

      <div class="quiz-dots" aria-label="题号快速跳转">
        <button
          v-for="(item, idx) in filteredQuizzes"
          :key="item.topicId"
          type="button"
          class="quiz-dot-btn"
          :class="{
            'is-current': idx === quizIndex % filteredQuizzes.length,
            'is-passed': learning.quizPassedIds.includes(item.topicId),
          }"
          :title="item.sourceTitle"
          @click="quizIndex = idx"
        >
          {{ idx + 1 }}
        </button>
      </div>
    </template>

    <div v-else class="callout-note">
      🎉 当前筛选条件下的自测题已全部通过！可以切换阶段或取消「仅看未通过」重温题目。
    </div>
  </section>
</template>

<style scoped>
.quiz-nav-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.muted-text {
  font-size: 0.85rem;
  color: var(--muted);
}

.detail-link {
  font-size: 0.84rem;
  font-weight: 600;
}

.quiz-dots {
  margin-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.quiz-dot-btn {
  width: 2rem;
  height: 2rem;
  padding: 0;
  font-size: 0.78rem;
  display: grid;
  place-items: center;
  border-radius: 7px;
}

.quiz-dot-btn.is-passed {
  border-color: var(--green-border);
  color: var(--green);
}

.quiz-dot-btn.is-current {
  background: var(--green);
  border-color: var(--green);
  color: #ffffff;
  font-weight: 700;
}

:root[data-theme="dark"] .quiz-dot-btn.is-current {
  color: #0b1812;
}
</style>
