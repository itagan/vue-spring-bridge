<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { resolveTopicId, syntaxGroups, syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import { canRunInSandbox } from '@/utils/codeRunner'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'
import InlineCodeRunner from '@/components/InlineCodeRunner.vue'
import QuizCard from '@/components/QuizCard.vue'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()
const query = ref('')
const useTypeScript = ref(true)
const onlyUnmastered = ref(false)
const onlyBookmarked = ref(false)
const hideAdvanced = ref(false)

const bookmarkedTopicCount = computed(
  () => syntaxTopics.filter(t => learning.isBookmarked(t.id)).length,
)
const advancedTopicCount = computed(
  () => syntaxTopics.filter(t => t.advanced).length,
)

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
          (!hideAdvanced.value || !t.advanced) &&
          (!onlyUnmastered.value || !learning.isCompleted(t.id)) &&
          (!onlyBookmarked.value || learning.isBookmarked(t.id)) &&
          (!term ||
            [t.title, t.scenario, t.jsCode, t.tsCode, t.javaCode, t.note]
              .join(' ')
              .toLowerCase()
              .includes(term)),
      ),
    }))
    .filter(g => g.items.length > 0)
})

const flatTopics = computed(() => groupedTopics.value.flatMap(g => g.items))

const currentTopic = computed(() => {
  const flat = flatTopics.value
  const rawQuery = typeof route.query.topic === 'string' ? route.query.topic : syntaxTopics[0].id
  const qId = resolveTopicId(rawQuery)
  return flat.find(t => t.id === qId) ?? flat[0] ?? null
})

const currentFlatIndex = computed(() =>
  currentTopic.value ? flatTopics.value.findIndex(t => t.id === currentTopic.value?.id) : -1,
)
const prevTopic = computed(() =>
  currentFlatIndex.value > 0 ? flatTopics.value[currentFlatIndex.value - 1] : null,
)
const nextTopic = computed(() =>
  currentFlatIndex.value >= 0 && currentFlatIndex.value < flatTopics.value.length - 1
    ? flatTopics.value[currentFlatIndex.value + 1]
    : null,
)

function masterAndNext() {
  if (!currentTopic.value) return
  learning.markCompleted(currentTopic.value.id)
  if (nextTopic.value) {
    selectTopic(nextTopic.value.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<template>
  <section class="split-workspace" aria-label="语法与类型速查">
    <aside class="sidebar-panel">
      <div class="subview-switch" style="display: grid; grid-template-columns: repeat(3, 1fr); margin-bottom: 0.75rem;" role="navigation" aria-label="语法查阅模式切换">
        <RouterLink to="/cheatsheet" class="subview-pill" style="padding: 0.28rem 0.2rem; font-size: 0.76rem;">⚡ 速查</RouterLink>
        <RouterLink to="/syntax" class="subview-pill is-active" style="padding: 0.28rem 0.2rem; font-size: 0.76rem;">🗂 卡片</RouterLink>
        <RouterLink to="/contract" class="subview-pill" style="padding: 0.28rem 0.2rem; font-size: 0.76rem;">🔄 契约</RouterLink>
      </div>
      <label style="display: block; margin-bottom: 0.5rem;">
        <span class="sidebar-group-title" style="display: block; margin-top: 0;">搜索 {{ syntaxTopics.length }} 个语法卡片</span>
        <input
          v-model="query"
          type="search"
          placeholder="搜索 Stream / record / ===..."
          style="width: 100%;"
        >
      </label>

      <div class="local-stage-pills" role="group" aria-label="按阶段筛选语法卡">
        <button
          v-for="st in (['all', 'L1', 'L2', 'L3'] as const)"
          :key="st"
          type="button"
          class="mini-stage-btn"
          :aria-pressed="learning.stageFilter === st"
          @click="learning.setStageFilter(st)"
        >
          {{ st === 'all' ? '全部' : st }}
        </button>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.3rem; margin-bottom: 0.35rem;">
        <button
          type="button"
          style="font-size: 0.78rem; padding: 0.32rem 0.4rem;"
          :aria-pressed="onlyUnmastered"
          @click="onlyUnmastered = !onlyUnmastered"
        >
          {{ onlyUnmastered ? '✓ 未掌握' : '只看未掌握' }}
        </button>
        <button
          type="button"
          style="font-size: 0.78rem; padding: 0.32rem 0.4rem;"
          :aria-pressed="onlyBookmarked"
          @click="onlyBookmarked = !onlyBookmarked"
        >
          ★ 收藏 ({{ bookmarkedTopicCount }})
        </button>
      </div>
      <button
        v-if="advancedTopicCount > 0"
        type="button"
        style="width: 100%; font-size: 0.78rem; padding: 0.32rem 0.45rem; margin-bottom: 0.45rem;"
        :aria-pressed="hideAdvanced"
        @click="hideAdvanced = !hideAdvanced"
      >
        {{ hideAdvanced ? `✓ 已隐藏 ${advancedTopicCount} 张高级卡` : `聚焦日常高频（隐藏 ${advancedTopicCount} 张高级卡）` }}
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
            <span v-if="item.advanced" class="stage-badge stage-L3" title="较为深入，初学可先跳过">高级</span>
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
            <span v-if="currentTopic.advanced" class="stage-badge stage-L3" title="较为深入，初学可先跳过">高级 · 可后学</span>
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
            :aria-pressed="learning.isBookmarked(currentTopic.id)"
            @click="learning.toggleBookmark(currentTopic.id)"
          >
            {{ learning.isBookmarked(currentTopic.id) ? '★ 已收藏' : '☆ 收藏' }}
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

      <InlineCodeRunner
        v-if="canRunInSandbox(currentTopic.jsCode, currentTopic.group)"
        :initial-code="currentTopic.jsCode"
        :java-code="currentTopic.javaCode"
        :expected-java-output="currentTopic.result"
      />

      <div class="callout-note">
        <strong>执行结果：</strong><code>{{ currentTopic.result }}</code>
      </div>
      <div class="callout-note">
        <strong>语言差异解析：</strong>{{ currentTopic.note }}
      </div>
      <div v-if="currentTopic.antiPattern" class="callout-warn">
        <strong>❌ 常见误写 vs ✅ 推荐写法：</strong>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 0.5rem; margin-top: 0.45rem;">
          <div style="padding: 0.45rem 0.65rem; border-radius: 7px; background: color-mix(in srgb, var(--danger, #c53030) 10%, transparent); border: 1px solid color-mix(in srgb, var(--danger, #c53030) 30%, transparent);">
            <div style="font-size: 0.76rem; font-weight: 700; margin-bottom: 0.2rem;">❌ 容易踩坑</div>
            <code style="font-size: 0.82rem; white-space: pre-wrap;">{{ currentTopic.antiPattern.bad }}</code>
          </div>
          <div style="padding: 0.45rem 0.65rem; border-radius: 7px; background: color-mix(in srgb, var(--green) 10%, transparent); border: 1px solid color-mix(in srgb, var(--green) 30%, transparent);">
            <div style="font-size: 0.76rem; font-weight: 700; margin-bottom: 0.2rem;">✅ 推荐写法</div>
            <code style="font-size: 0.82rem; white-space: pre-wrap;">{{ currentTopic.antiPattern.good }}</code>
          </div>
        </div>
        <p style="margin: 0.4rem 0 0; font-size: 0.86rem;">{{ currentTopic.antiPattern.reason }}</p>
      </div>
      <div v-if="currentTopic.why" class="callout-warn">
        <strong>为什么这样设计（底层原因）：</strong>{{ currentTopic.why }}
      </div>
      <div v-if="learning.isVueFirst ? currentTopic.feToBeTip : currentTopic.beToFeTip" class="callout-note">
        <strong>{{ learning.isVueFirst ? '前端 → 后端实战点拨：' : '后端 → 前端实战点拨：' }}</strong>
        {{ learning.isVueFirst ? currentTopic.feToBeTip : currentTopic.beToFeTip }}
      </div>
      <div v-if="useTypeScript" class="callout-note">
        <strong>TypeScript 补充：</strong>{{ currentTopic.tsNote }}
      </div>

      <QuizCard
        v-if="currentTopic.quiz"
        :quiz="currentTopic.quiz"
        :topic-id="currentTopic.id"
      />

      <footer class="card-nav-footer">
        <button
          type="button"
          :disabled="!prevTopic"
          @click="prevTopic && selectTopic(prevTopic.id)"
        >
          ← 上一张{{ prevTopic ? `：${prevTopic.title.slice(0, 10)}` : '' }}
        </button>

        <span style="font-size: 0.82rem; color: var(--muted);">
          当前列表第 {{ currentFlatIndex + 1 }} / {{ flatTopics.length }} 张
        </span>

        <button
          v-if="nextTopic"
          type="button"
          class="primary"
          @click="masterAndNext"
        >
          ✓ 标记掌握并看下一张 →
        </button>
        <button
          v-else
          type="button"
          class="primary"
          @click="learning.markCompleted(currentTopic.id)"
        >
          ✓ 标记掌握本张卡片
        </button>
      </footer>
    </article>

    <article v-else class="card">
      <p role="status">没有匹配的语法主题，试试搜索「Stream」、「Optional」或清空关键词。</p>
    </article>
  </section>
</template>
