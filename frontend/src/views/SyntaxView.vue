<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { syntaxGroups, syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import QuizCard from '@/components/QuizCard.vue'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()
const query = ref('')
const useTypeScript = ref(true)
const onlyUnmastered = ref(false)

function selectTopic(id: string) {
  router.replace({ query: { ...route.query, topic: id } })
}

const groupedTopics = computed(() => {
  const term = query.value.trim().toLowerCase()
  return syntaxGroups
    .map(group => ({
      group,
      items: syntaxTopics.filter(
        t =>
          t.group === group &&
          (learning.stageFilter === 'all' || t.stage === learning.stageFilter) &&
          (!onlyUnmastered.value || !learning.isCompleted(t.id)) &&
          (!term ||
            [t.title, t.scenario, t.jsCode, t.tsCode, t.javaCode, t.note]
              .join(' ')
              .toLowerCase()
              .includes(term)),
      ),
    }))
    .filter(g => g.items.length > 0)
})

const currentTopic = computed(() => {
  const flat = groupedTopics.value.flatMap(g => g.items)
  const qId = typeof route.query.topic === 'string' ? route.query.topic : syntaxTopics[0].id
  return flat.find(t => t.id === qId) ?? flat[0] ?? null
})
</script>

<template>
  <section class="split-workspace" aria-label="语法与类型速查">
    <aside class="sidebar-panel">
      <label style="display: block; margin-bottom: 0.5rem;">
        <span class="sidebar-group-title" style="display: block; margin-top: 0;">搜索 {{ syntaxTopics.length }} 个语法卡片</span>
        <input
          v-model="query"
          type="search"
          placeholder="搜索 Stream / record..."
          style="width: 100%;"
        >
      </label>
      <button
        type="button"
        style="width: 100%; font-size: 0.84rem; margin-bottom: 0.35rem;"
        :aria-pressed="onlyUnmastered"
        @click="onlyUnmastered = !onlyUnmastered"
      >
        {{ onlyUnmastered ? '✓ 仅显示未掌握卡片' : '只看未掌握卡片' }}
      </button>

      <div v-for="section in groupedTopics" :key="section.group">
        <div class="sidebar-group-title">{{ section.group }}</div>
        <button
          v-for="item in section.items"
          :key="item.id"
          type="button"
          class="sidebar-btn"
          :aria-pressed="currentTopic?.id === item.id"
          @click="selectTopic(item.id)"
        >
          <span>{{ item.title }}</span>
          <span style="display: inline-flex; align-items: center; gap: 0.3rem;">
            <span class="stage-badge" :class="'stage-' + item.stage">{{ item.stage }}</span>
            <span v-if="learning.isCompleted(item.id)" class="check-dot">✓</span>
          </span>
        </button>
      </div>
    </aside>

    <article v-if="currentTopic" class="card">
      <div class="section-header">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="stage-badge" :class="'stage-' + currentTopic.stage">{{ currentTopic.stage }}</span>
            <h2 style="margin: 0;">{{ currentTopic.title }}</h2>
          </div>
          <p>场景：{{ currentTopic.scenario }}</p>
        </div>
        <div class="pill-group">
          <button
            type="button"
            :aria-pressed="!useTypeScript"
            @click="useTypeScript = false"
          >
            JavaScript
          </button>
          <button
            type="button"
            :aria-pressed="useTypeScript"
            @click="useTypeScript = true"
          >
            TypeScript
          </button>
          <button
            type="button"
            :aria-pressed="learning.isCompleted(currentTopic.id)"
            @click="learning.toggleCompleted(currentTopic.id)"
          >
            {{ learning.isCompleted(currentTopic.id) ? '✓ 已掌握' : '标记掌握' }}
          </button>
        </div>
      </div>

      <DualCodeCompare>
        <template #vue>
          <CodeBlock
            :source="useTypeScript ? currentTopic.tsCode : currentTopic.jsCode"
            :language="useTypeScript ? 'typescript' : 'javascript'"
            :title="useTypeScript ? 'TypeScript (前端)' : 'JavaScript (前端)'"
          />
        </template>
        <template #spring>
          <CodeBlock :source="currentTopic.javaCode" language="java" title="Java 17 (后端)" />
        </template>
      </DualCodeCompare>

      <div class="callout-note">
        <strong>执行结果：</strong><code>{{ currentTopic.result }}</code>
      </div>
      <div class="callout-note">
        <strong>语言差异解析：</strong>{{ currentTopic.note }}
      </div>
      <div v-if="currentTopic.why" class="callout-warn">
        <strong>为什么这样设计（底层原因）：</strong>{{ currentTopic.why }}
      </div>
      <div v-if="useTypeScript" class="callout-note">
        <strong>TypeScript 补充：</strong>{{ currentTopic.tsNote }}
      </div>

      <QuizCard
        v-if="currentTopic.quiz"
        :quiz="currentTopic.quiz"
        :topic-id="currentTopic.id"
      />
    </article>

    <article v-else class="card">
      <p role="status">没有匹配的语法主题，试试搜索「Stream」、「Optional」或清空关键词。</p>
    </article>
  </section>
</template>
