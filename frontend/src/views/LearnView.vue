<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { findLessonById, flattenLessons, getTrack, tracks } from '@/data/curriculum'
import { stackComparisons } from '@/data/stackComparisons'
import { syntaxTopics } from '@/data/syntaxTopics'
import { useLearningStore } from '@/stores/useLearningStore'
import type { QuizQuestion } from '@/types/learning'
import LessonBlockRenderer from '@/components/LessonBlockRenderer.vue'
import QuizCard from '@/components/QuizCard.vue'

const route = useRoute()
const router = useRouter()
const learning = useLearningStore()

const paramLessonId = computed(() =>
  typeof route.params.lessonId === 'string' && route.params.lessonId
    ? route.params.lessonId
    : undefined,
)

// 若 URL 中的 lessonId 明确属于另一方向（如分享链接 fe-2-1 或 be-3-1），自动切换到对应方向
watch(
  paramLessonId,
  (id) => {
    if (!id) return
    if (id.startsWith('fe-') && learning.direction !== 'vue-to-java') {
      learning.setDirection('vue-to-java')
    } else if (id.startsWith('be-') && learning.direction !== 'java-to-vue') {
      learning.setDirection('java-to-vue')
    }
  },
  { immediate: true },
)

const activeTrack = computed(() => getTrack(learning.direction))

const resolved = computed(() => {
  const id = paramLessonId.value
  const belongsToActiveTrack = id
    ? flattenLessons(learning.direction).some(item => item.lesson.id === id)
    : false
  const targetId = belongsToActiveTrack ? id : learning.trackProgress.resumeLesson.id
  return findLessonById(learning.direction, targetId)
})

const currentLesson = computed(() => resolved.value.current)

const moduleCheckpointQuizzes = computed(() => {
  if (!resolved.value.isModuleLastLesson) return []
  const mod = tracks[learning.direction].modules.find(m => m.id === resolved.value.moduleId)
  if (!mod) return []
  const seen = new Set<string>()
  const list: Array<{ topicId: string; label: string; quiz: QuizQuestion }> = []
  for (const les of mod.lessons) {
    for (const blk of les.blocks) {
      if (blk.type === 'syntax') {
        const hit = syntaxTopics.find(t => t.title === blk.title)
        if (hit?.quiz && !seen.has(hit.id)) {
          seen.add(hit.id)
          list.push({ topicId: hit.id, label: hit.title, quiz: hit.quiz })
        }
      } else if (blk.type === 'pillar') {
        const hit = stackComparisons.find(p => p.id === blk.id)
        if (hit?.quiz && !seen.has(hit.id)) {
          seen.add(hit.id)
          list.push({ topicId: hit.id, label: hit.title, quiz: hit.quiz })
        }
      }
    }
  }
  return list
})

const moduleQuizPassedCount = computed(
  () => moduleCheckpointQuizzes.value.filter(q => learning.quizPassedIds.includes(q.topicId)).length,
)

watch(
  () => [learning.direction, currentLesson.value.id] as const,
  ([dir, lessonId]) => {
    learning.setLastLesson(lessonId, dir)
    if (paramLessonId.value !== lessonId) {
      router.replace({ name: 'learn', params: { lessonId } })
    }
  },
  { immediate: true },
)

function goLesson(lessonId: string) {
  router.push({ name: 'learn', params: { lessonId } })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function completeAndNext() {
  learning.markCompleted(currentLesson.value.id)
  if (resolved.value.next) {
    goLesson(resolved.value.next.id)
  }
}

function moduleDoneCount(moduleId: string) {
  const mod = tracks[learning.direction].modules.find(m => m.id === moduleId)
  if (!mod) return { done: 0, total: 0 }
  const done = mod.lessons.filter(l => learning.isCompleted(l.id)).length
  return { done, total: mod.lessons.length }
}

function hasOpenModalDialog(): boolean {
  return document.querySelector('[role="dialog"][aria-modal="true"]') !== null
}

function onKeyNav(e: KeyboardEvent) {
  if (e.defaultPrevented || hasOpenModalDialog()) {
    return
  }
  const target = e.target as HTMLElement | null
  const tag = target?.tagName
  if (
    tag === 'INPUT'
    || tag === 'TEXTAREA'
    || tag === 'SELECT'
    || target?.isContentEditable
    || e.metaKey
    || e.ctrlKey
    || e.altKey
  ) {
    return
  }
  if (e.key === 'ArrowLeft' && resolved.value.prev) {
    goLesson(resolved.value.prev.id)
  } else if (e.key === 'ArrowRight' && resolved.value.next) {
    goLesson(resolved.value.next.id)
  }
}

onMounted(() => window.addEventListener('keydown', onKeyNav))
onUnmounted(() => window.removeEventListener('keydown', onKeyNav))
</script>

<template>
  <div class="learn-layout">
    <!-- 移动端折叠大纲抽屉 -->
    <details class="mobile-syllabus card">
      <summary>
        <span>
          📚 课程目录 · 第 {{ resolved.index + 1 }}/{{ resolved.total }} 课（{{ learning.trackProgress.percent }}%）
        </span>
        <span class="drawer-toggle-hint" aria-hidden="true" />
      </summary>
      <div class="syllabus-groups" style="margin-top: 0.75rem;">
        <div v-for="mod in activeTrack.modules" :key="mod.id" class="syllabus-mod">
          <div class="syllabus-mod-title">
            <span>{{ mod.title }}</span>
            <span class="mod-count">{{ moduleDoneCount(mod.id).done }}/{{ moduleDoneCount(mod.id).total }}</span>
          </div>
          <button
            v-for="item in mod.lessons"
            :key="item.id"
            type="button"
            class="sidebar-btn lesson-nav-btn"
            :aria-pressed="currentLesson.id === item.id"
            @click="goLesson(item.id)"
          >
            <span class="lesson-nav-label">
              <span class="status-dot" :class="{ 'is-done': learning.isCompleted(item.id) }">
                {{ learning.isCompleted(item.id) ? '✓' : '·' }}
              </span>
              <span>{{ item.title }}</span>
            </span>
            <span class="stage-badge" :class="'stage-' + item.stage">{{ item.stage }}</span>
          </button>
        </div>
      </div>
    </details>

    <!-- 桌面端吸顶课程大纲 -->
    <aside class="sidebar-panel desktop-syllabus" aria-label="课程路线大纲">
      <div class="track-progress-box">
        <div class="track-progress-head">
          <strong>{{ activeTrack.label }}</strong>
          <span>{{ learning.trackProgress.done }}/{{ learning.trackProgress.total }}</span>
        </div>
        <div class="progress-track" role="progressbar" :aria-valuenow="learning.trackProgress.percent" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" :style="{ width: `${learning.trackProgress.percent}%` }" />
        </div>
      </div>

      <div v-for="mod in activeTrack.modules" :key="mod.id" class="syllabus-mod">
        <div class="syllabus-mod-title">
          <span>{{ mod.title }}</span>
          <span class="mod-count">{{ moduleDoneCount(mod.id).done }}/{{ moduleDoneCount(mod.id).total }}</span>
        </div>
        <button
          v-for="item in mod.lessons"
          :key="item.id"
          type="button"
          class="sidebar-btn lesson-nav-btn"
          :aria-pressed="currentLesson.id === item.id"
          @click="goLesson(item.id)"
        >
          <span class="lesson-nav-label">
            <span class="status-dot" :class="{ 'is-done': learning.isCompleted(item.id) }">
              {{ learning.isCompleted(item.id) ? '✓' : '·' }}
            </span>
            <span>{{ item.title }}</span>
          </span>
          <span class="stage-badge" :class="'stage-' + item.stage">{{ item.stage }}</span>
        </button>
      </div>
    </aside>

    <!-- 右侧主课堂区 -->
    <article class="card lesson-player" aria-live="polite">
      <div class="lesson-meta-bar">
        <div class="lesson-crumb">
          <span class="stage-badge" :class="'stage-' + currentLesson.stage">{{ currentLesson.stage }}</span>
          <span>{{ resolved.moduleTitle }}</span>
          <span>·</span>
          <span>第 {{ resolved.index + 1 }} / {{ resolved.total }} 课</span>
          <span>·</span>
          <span>⏱ 约 {{ currentLesson.minutes }} 分钟</span>
        </div>
        <div class="pill-group">
          <button
            type="button"
            :aria-pressed="learning.isBookmarked(currentLesson.id)"
            @click="learning.toggleBookmark(currentLesson.id)"
          >
            {{ learning.isBookmarked(currentLesson.id) ? '★ 已收藏' : '☆ 收藏' }}
          </button>
          <button
            type="button"
            :aria-pressed="learning.isCompleted(currentLesson.id)"
            @click="learning.toggleCompleted(currentLesson.id)"
          >
            {{ learning.isCompleted(currentLesson.id) ? '✓ 本课已学完' : '标记已学完' }}
          </button>
        </div>
      </div>

      <h2 class="lesson-title">{{ currentLesson.title }}</h2>

      <!-- 核心教学法：从已知映射到未知（类比桥） -->
      <section class="mental-bridge" aria-label="跨端心智类比桥">
        <div class="bridge-grid">
          <div class="bridge-box">
            <span class="bridge-tag">你已经熟悉的（{{ activeTrack.knownLang }}）</span>
            <strong>{{ currentLesson.bridge.known }}</strong>
          </div>
          <div class="bridge-arrow" aria-hidden="true">⇄</div>
          <div class="bridge-box bridge-target">
            <span class="bridge-tag">本课要掌握的（{{ activeTrack.targetLang }}）</span>
            <strong>{{ currentLesson.bridge.target }}</strong>
          </div>
        </div>
        <p class="bridge-explain">{{ currentLesson.bridge.explain }}</p>
      </section>

      <!-- 本课目标 -->
      <div class="goals-box">
        <strong>🎯 本课达成目标：</strong>
        <ul class="goals-list">
          <li v-for="(goal, i) in currentLesson.goals" :key="i">{{ goal }}</li>
        </ul>
      </div>

      <!-- 渐进式内容块 -->
      <div class="lesson-blocks-stack">
        <LessonBlockRenderer
          v-for="(blk, idx) in currentLesson.blocks"
          :key="`${currentLesson.id}-${idx}`"
          :block="blk"
        />
      </div>

      <!-- 本课核心记忆卡 -->
      <section class="takeaway-box" aria-label="本课要点总结">
        <strong>💡 记住这几条就够了（核心结论）：</strong>
        <ul class="goals-list">
          <li v-for="(pt, idx) in currentLesson.takeaways" :key="idx">{{ pt }}</li>
        </ul>
      </section>

      <!-- 模块收官综合小测（每章最后一课自动出现） -->
      <details
        v-if="moduleCheckpointQuizzes.length > 0"
        class="module-checkpoint"
        :open="moduleQuizPassedCount < moduleCheckpointQuizzes.length"
      >
        <summary class="checkpoint-summary">
          <span>
            🏆 本章收官通关检验（已通过 {{ moduleQuizPassedCount }} / {{ moduleCheckpointQuizzes.length }} 题）
          </span>
          <span class="checkpoint-hint">检验本章核心陷阱</span>
        </summary>
        <div class="checkpoint-list">
          <QuizCard
            v-for="qItem in moduleCheckpointQuizzes"
            :key="qItem.topicId"
            :quiz="qItem.quiz"
            :topic-id="qItem.topicId"
          />
        </div>
      </details>

      <!-- 底部翻页操作栏 -->
      <footer class="lesson-footer">
        <button
          type="button"
          :disabled="!resolved.prev"
          @click="resolved.prev && goLesson(resolved.prev.id)"
        >
          ← 上一课{{ resolved.prev ? `：${resolved.prev.title.slice(0, 12)}…` : '' }}
        </button>

        <span class="kbd-hint">支持键盘 ← / → 快速切课</span>

        <button
          v-if="resolved.next"
          type="button"
          class="primary"
          @click="completeAndNext"
        >
          ✓ 完成并进入下一课 →
        </button>
        <button
          v-else
          type="button"
          class="primary"
          @click="learning.markCompleted(currentLesson.id)"
        >
          🎉 标记完成全部主线课程！
        </button>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.learn-layout {
  display: grid;
  grid-template-columns: 20rem minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.mobile-syllabus {
  display: none;
  padding: 0.85rem 1rem;
}

.mobile-syllabus summary {
  cursor: pointer;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  list-style: none;
}

.drawer-toggle-hint::after {
  content: '展开 ▾';
  font-size: 0.8rem;
  color: var(--muted);
  white-space: nowrap;
}

.mobile-syllabus[open] .drawer-toggle-hint::after {
  content: '收起 ▴';
}

.track-progress-box {
  padding: 0.75rem 0.85rem;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  margin-bottom: 0.85rem;
}

.track-progress-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.82rem;
  margin-bottom: 0.45rem;
}

.progress-track {
  height: 7px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--green);
  transition: width 0.25s ease;
}

.syllabus-mod {
  margin-bottom: 0.75rem;
}

.syllabus-mod-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--muted);
  margin: 0.65rem 0 0.35rem;
}

.mod-count {
  font-variant-numeric: tabular-nums;
}

.lesson-nav-btn {
  padding: 0.42rem 0.55rem;
  font-size: 0.84rem;
}

.lesson-nav-label {
  display: inline-flex;
  align-items: flex-start;
  gap: 0.4rem;
  min-width: 0;
}

.status-dot {
  display: inline-grid;
  place-items: center;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 999px;
  font-size: 0.72rem;
  background: var(--surface);
  color: var(--muted);
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.status-dot.is-done {
  background: var(--green);
  color: #fff;
}

:root[data-theme="dark"] .status-dot.is-done {
  color: #0b1812;
}

.lesson-player {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  min-width: 0;
}

.lesson-meta-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.lesson-crumb {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
  font-size: 0.85rem;
  color: var(--muted);
}

.lesson-title {
  margin: 0;
  font-size: clamp(1.3rem, 2.2vw, 1.65rem);
  line-height: 1.3;
}

.mental-bridge {
  padding: 1rem 1.1rem;
  border-radius: 12px;
  border: 1px solid var(--green-border);
  background: color-mix(in srgb, var(--green-soft) 45%, var(--paper));
  display: grid;
  gap: 0.7rem;
}

.bridge-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.65rem;
  align-items: stretch;
}

.bridge-box {
  padding: 0.65rem 0.85rem;
  border-radius: 9px;
  background: var(--paper);
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.bridge-target {
  border-color: var(--green-border);
}

.bridge-tag {
  font-size: 0.74rem;
  color: var(--muted);
}

.bridge-arrow {
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--green);
  font-size: 1.2rem;
}

.bridge-explain {
  margin: 0;
  font-size: 0.92rem;
}

.goals-box {
  padding: 0.85rem 1rem;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  font-size: 0.92rem;
}

.goals-list {
  margin: 0.35rem 0 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.25rem;
}

.lesson-blocks-stack {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.takeaway-box {
  padding: 0.95rem 1.1rem;
  border-radius: 12px;
  border: 1px solid var(--green-border);
  background: var(--surface);
  font-size: 0.93rem;
}

.module-checkpoint {
  padding: 1rem 1.1rem;
  border-radius: 12px;
  border: 1.5px dashed var(--green-border);
  background: color-mix(in srgb, var(--green-soft) 28%, var(--paper));
}

.checkpoint-summary {
  cursor: pointer;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.checkpoint-hint {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--muted);
}

.checkpoint-list {
  display: grid;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.lesson-footer {
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.kbd-hint {
  font-size: 0.8rem;
  color: var(--muted);
}

@media (max-width: 960px) {
  .learn-layout {
    grid-template-columns: 1fr;
  }

  .desktop-syllabus {
    display: none;
  }

  .mobile-syllabus {
    display: block;
  }

  .bridge-grid {
    grid-template-columns: 1fr;
  }

  .bridge-arrow {
    display: none;
  }
}
</style>
