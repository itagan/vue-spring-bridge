<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveTopicId } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { QuizQuestion } from '@/types/learning'

const props = defineProps<{
  quiz: QuizQuestion
  topicId: string
}>()

const learning = useLearningStore()
const picked = ref<number | null>(null)
const showAnswer = ref(false)
const hadWrongInSession = ref(false)

const normalizedId = computed(() => resolveTopicId(props.topicId))
const inWrongQueue = computed(() => learning.wrongQuizIds.includes(normalizedId.value))

watch(
  () => props.quiz.id,
  () => {
    picked.value = null
    showAnswer.value = false
    hadWrongInSession.value = false
  },
)

const isRight = computed(() => picked.value === props.quiz.correctIndex)

function choose(index: number) {
  if (picked.value !== null && isRight.value) return
  picked.value = index
  if (index === props.quiz.correctIndex) {
    showAnswer.value = true
    learning.markQuizPassed(normalizedId.value, !hadWrongInSession.value)
  } else {
    hadWrongInSession.value = true
    learning.markQuizWrong(normalizedId.value)
  }
}

function resetAttempt() {
  picked.value = null
  showAnswer.value = false
}
</script>

<template>
  <section class="quiz-card" aria-label="随堂自测">
    <div class="quiz-header">
      <strong>📝 随堂检验</strong>
      <div class="pill-group">
        <button
          v-if="picked !== null && !isRight"
          type="button"
          class="btn-ghost"
          style="padding: 0.18rem 0.55rem; font-size: 0.78rem;"
          @click="resetAttempt"
        >
          重试本题
        </button>
        <span v-if="inWrongQueue" class="wrong-queue-badge" title="答错过，已加入错题复习队列（下次一次答对自动移出）">
          待复习
        </span>
        <button
          v-if="inWrongQueue && isRight"
          type="button"
          class="btn-ghost"
          style="padding: 0.14rem 0.5rem; font-size: 0.76rem;"
          @click="learning.removeWrongQuiz(normalizedId)"
        >
          移出错题本
        </button>
        <span v-if="learning.quizPassedIds.includes(normalizedId)" class="quiz-badge">✓ 已掌握</span>
      </div>
    </div>

    <p class="quiz-prompt">{{ quiz.prompt }}</p>

    <div class="quiz-options">
      <button
        v-for="(opt, idx) in quiz.options"
        :key="idx"
        type="button"
        class="quiz-option"
        :class="{
          'is-correct': (isRight || showAnswer) && idx === quiz.correctIndex,
          'is-wrong': picked === idx && idx !== quiz.correctIndex,
        }"
        @click="choose(idx)"
      >
        <span class="opt-letter">{{ String.fromCharCode(65 + idx) }}</span>
        <span>{{ opt }}</span>
      </button>
    </div>

    <div v-if="picked !== null" class="callout-note quiz-feedback">
      <div>
        <strong>{{ isRight ? '✓ 回答正确：' : '✗ 已记入错题本（可换个选项重试）：' }}</strong>
        <span v-if="isRight || showAnswer">{{ quiz.explanation }}</span>
        <span v-else>这个选项落入了跨端常见误区，试试再思考一下，或点击右侧直接看解析。</span>
      </div>
      <button
        v-if="!isRight && !showAnswer"
        type="button"
        class="btn-ghost"
        style="padding: 0.2rem 0.55rem; font-size: 0.8rem; flex-shrink: 0;"
        @click="showAnswer = true"
      >
        查看解析
      </button>
    </div>
  </section>
</template>

<style scoped>
.quiz-card {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.quiz-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}

.quiz-badge {
  font-size: 0.78rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--green-soft);
  color: var(--green);
  font-weight: 600;
}

.wrong-queue-badge {
  font-size: 0.75rem;
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  background: var(--warn-bg);
  border: 1px solid var(--warn-border);
  color: var(--warn-ink);
  font-weight: 600;
}

.quiz-prompt {
  margin: 0 0 0.75rem;
  font-weight: 600;
}

.quiz-options {
  display: grid;
  gap: 0.45rem;
}

.quiz-option {
  text-align: left;
  background: var(--paper);
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
}

.opt-letter {
  display: inline-grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 5px;
  background: var(--surface);
  font-size: 0.78rem;
  font-weight: 700;
  flex-shrink: 0;
}

.quiz-option.is-correct {
  border-color: var(--green);
  background: var(--green-soft);
  color: var(--green);
  font-weight: 600;
}

.quiz-option.is-wrong {
  border-color: var(--error-border);
  background: var(--error-bg);
  color: var(--error-ink);
}

.quiz-feedback {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}
</style>
