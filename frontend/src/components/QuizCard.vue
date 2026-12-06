<script setup lang="ts">
import { ref, watch } from 'vue'
import { useLearningStore } from '@/stores/useLearningStore'
import type { QuizQuestion } from '@/types/learning'

const props = defineProps<{
  quiz: QuizQuestion
  topicId: string
}>()

const learning = useLearningStore()
const picked = ref<number | null>(null)

watch(() => props.quiz.id, () => {
  picked.value = null
})

function choose(index: number) {
  picked.value = index
  if (index === props.quiz.correctIndex) {
    learning.markQuizPassed(props.topicId)
  }
}
</script>

<template>
  <section class="quiz-card" aria-label="随堂自测">
    <div class="quiz-header">
      <strong>随堂自测</strong>
      <span v-if="learning.quizPassedIds.includes(topicId)" class="quiz-badge">已通过</span>
    </div>
    <p class="quiz-prompt">{{ quiz.prompt }}</p>
    <div class="quiz-options">
      <button
        v-for="(opt, idx) in quiz.options"
        :key="idx"
        type="button"
        class="quiz-option"
        :class="{
          'is-correct': picked !== null && idx === quiz.correctIndex,
          'is-wrong': picked === idx && idx !== quiz.correctIndex,
        }"
        @click="choose(idx)"
      >
        {{ String.fromCharCode(65 + idx) }}. {{ opt }}
      </button>
    </div>
    <p v-if="picked !== null" class="callout-note">
      <strong>{{ picked === quiz.correctIndex ? '回答正确：' : '再想一想：' }}</strong>
      {{ quiz.explanation }}
    </p>
  </section>
</template>

<style scoped>
.quiz-card {
  margin-top: 1.25rem;
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.quiz-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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

.quiz-prompt {
  margin: 0 0 0.75rem;
  font-weight: 500;
}

.quiz-options {
  display: grid;
  gap: 0.45rem;
}

.quiz-option {
  text-align: left;
  background: var(--paper);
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
</style>
