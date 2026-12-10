<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { flattenLessons, getTrack, tracks } from '@/data/curriculum'
import { externalResources } from '@/data/externalResources'
import { projectFiles } from '@/data/projectFiles'
import { beToFeQuestions, feToBeQuestions } from '@/data/startContent'
import { useLearningStore } from '@/stores/useLearningStore'
import type { LearningDirection } from '@/types/learning'
import CodeBlock from '@/components/CodeBlock.vue'

const router = useRouter()
const learning = useLearningStore()
const confirmReset = ref(false)
const backupFeedback = ref('')
const importInputRef = ref<HTMLInputElement | null>(null)
const magicTab = ref<'fe-to-be' | 'be-to-fe'>(learning.isVueFirst ? 'fe-to-be' : 'be-to-fe')
const activeMagicIdx = ref(0)

const activeTrack = computed(() => getTrack(learning.direction))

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

function statsForDirection(dir: LearningDirection) {
  const lessons = flattenLessons(dir).map(x => x.lesson)
  const done = lessons.filter(l => learning.isCompleted(l.id)).length
  const savedId = learning.lastLessonByDir[dir]
  const saved = savedId ? lessons.find(l => l.id === savedId) : undefined
  const nextLesson =
    saved && !learning.isCompleted(saved.id)
      ? saved
      : (lessons.find(l => !learning.isCompleted(l.id)) ?? lessons[0])
  return {
    done,
    total: lessons.length,
    percent: Math.round((done / lessons.length) * 100),
    nextLesson,
    started: done > 0 || Boolean(saved),
  }
}

function chooseAndStart(dir: LearningDirection, lessonId?: string) {
  learning.setDirection(dir)
  const target = lessonId ?? statsForDirection(dir).nextLesson.id
  router.push({ name: 'learn', params: { lessonId: target } })
}

function selectRoleOnly(dir: LearningDirection) {
  learning.setDirection(dir)
}

function handleReset() {
  if (!confirmReset.value) {
    confirmReset.value = true
    setTimeout(() => {
      confirmReset.value = false
    }, 3500)
    return
  }
  learning.resetProgress()
  confirmReset.value = false
}

function downloadBackup() {
  const blob = new Blob([learning.exportProgressJson()], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'vue-spring-bridge-progress.json'
  a.click()
  URL.revokeObjectURL(url)
  backupFeedback.value = '已导出备份'
  setTimeout(() => {
    backupFeedback.value = ''
  }, 2200)
}

async function onImportFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const text = await file.text()
  const ok = learning.importProgressJson(text)
  backupFeedback.value = ok ? '✓ 已恢复进度' : '✗ 文件格式无效'
  ;(e.target as HTMLInputElement).value = ''
  setTimeout(() => {
    backupFeedback.value = ''
  }, 2500)
}
const featuredExternalIds = ['res-ruanyifeng-es6', 'res-js-info', 'res-vue3-migration', 'res-component-party', 'res-java-almanac', 'res-spring-guides']
const featuredExternals = externalResources.filter(r => featuredExternalIds.includes(r.id))

const allLessonsById = new Map(
  [...flattenLessons('vue-to-java'), ...flattenLessons('java-to-vue')].map(x => [x.lesson.id, x.lesson.title]),
)

const bookmarkedEntries = computed(() =>
  learning.bookmarkedIds.map((id) => {
    const lessonTitle = allLessonsById.get(id)
    if (lessonTitle) {
      return { id, kind: '课程', label: lessonTitle, to: { name: 'learn', params: { lessonId: id } } }
    }
    if (id.startsWith('syn-')) {
      return { id, kind: '语法卡', label: id.replace(/^syn-/, ''), to: { path: '/syntax', query: { topic: id } } }
    }
    if (id.startsWith('c-')) {
      return { id, kind: '速查', label: id.replace(/^c-/, ''), to: { path: '/cheatsheet', query: { row: id } } }
    }
    return { id, kind: '专题', label: id, to: { path: '/compare', query: { pillar: id } } }
  }),
)

const hasReviewItems = computed(
  () => bookmarkedEntries.value.length > 0 || learning.wrongQuizIds.length > 0,
)
</script>

<template>
  <div class="home-stack">
    <!-- 1. 角色方向选择与一键进入课堂 -->
    <section class="card hero-card" aria-label="选择你的学习起点">
      <div class="section-header">
        <div>
          <h2>用你已经掌握的技术栈，快速打通对岸核心体系</h2>
          <p>
            全站围绕同一个可运行的「任务清单」全栈工程，把<strong>你熟悉的语言永远排在左侧</strong>，逐层映射到未知技术栈。
          </p>
        </div>
        <div class="pill-group">
          <span v-if="learning.totalCompletedCount > 0" class="progress-pill">
            累计掌握 <strong>{{ learning.totalCompletedCount }}</strong> 项
          </span>
          <button type="button" class="btn-ghost" style="font-size: 0.8rem;" @click="downloadBackup">
            导出备份
          </button>
          <button type="button" class="btn-ghost" style="font-size: 0.8rem;" @click="importInputRef?.click()">
            导入恢复
          </button>
          <input
            ref="importInputRef"
            type="file"
            accept="application/json"
            style="display: none;"
            @change="onImportFile"
          >
          <span v-if="backupFeedback" class="side-badge">{{ backupFeedback }}</span>
          <button
            v-if="learning.totalCompletedCount > 0"
            type="button"
            :class="confirmReset ? 'btn-warn' : 'btn-ghost'"
            style="font-size: 0.8rem;"
            @click="handleReset"
          >
            {{ confirmReset ? '再次点击确认清空' : '重置进度' }}
          </button>
        </div>
      </div>

      <div class="dual-grid">
        <!-- 前端学后端卡 -->
        <div
          class="role-card"
          :class="{ 'is-active-role': learning.isVueFirst }"
          @click="selectRoleOnly('vue-to-java')"
        >
          <div class="role-card-top">
            <span class="side-badge">路线 A · 我是前端开发者</span>
            <span class="role-stat">
              {{ statsForDirection('vue-to-java').done }}/{{ statsForDirection('vue-to-java').total }} 课
            </span>
          </div>
          <h3>从 Vue 3 / TS 入门 Java 17 & Spring Boot</h3>
          <p class="role-desc">{{ tracks['vue-to-java'].promise }}</p>
          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${statsForDirection('vue-to-java').percent}%` }"
            />
          </div>
          <div class="role-actions" @click.stop>
            <button
              type="button"
              class="primary"
              @click="chooseAndStart('vue-to-java')"
            >
              {{
                statsForDirection('vue-to-java').started
                  ? `继续：${statsForDirection('vue-to-java').nextLesson.title.slice(0, 14)}… →`
                  : '开始第 1 课：强类型与变量 →'
              }}
            </button>
            <button
              type="button"
              @click="learning.setDirection('vue-to-java'); router.push('/engineering')"
            >
              看 Maven 工程化
            </button>
          </div>
        </div>

        <!-- 后端学前端卡 -->
        <div
          class="role-card"
          :class="{ 'is-active-role': !learning.isVueFirst }"
          @click="selectRoleOnly('java-to-vue')"
        >
          <div class="role-card-top">
            <span class="side-badge">路线 B · 我是后端开发者</span>
            <span class="role-stat">
              {{ statsForDirection('java-to-vue').done }}/{{ statsForDirection('java-to-vue').total }} 课
            </span>
          </div>
          <h3>从 Java / Spring 入门 Vue 3 & TS 工程体系</h3>
          <p class="role-desc">{{ tracks['java-to-vue'].promise }}</p>
          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${statsForDirection('java-to-vue').percent}%` }"
            />
          </div>
          <div class="role-actions" @click.stop>
            <button
              type="button"
              class="primary"
              @click="chooseAndStart('java-to-vue')"
            >
              {{
                statsForDirection('java-to-vue').started
                  ? `继续：${statsForDirection('java-to-vue').nextLesson.title.slice(0, 14)}… →`
                  : '开始第 1 课：事件循环与作用域 →'
              }}
            </button>
            <button
              type="button"
              @click="learning.setDirection('java-to-vue'); router.push('/engineering')"
            >
              看 Vite 工程化
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 1.5 我的收藏与错题速览（有收藏或错题时自动展示） -->
    <section v-if="hasReviewItems" class="card review-card" aria-label="我的收藏与错题速览">
      <div class="section-header" style="margin-bottom: 0.7rem;">
        <div>
          <h3>📌 我的收藏与错题速览</h3>
          <p>快速回看你标星的重点知识点，或清空错题本里的薄弱环节。</p>
        </div>
        <RouterLink
          v-if="learning.wrongQuizIds.length"
          to="/quiz"
          class="nav-link"
          style="border-color: var(--green);"
        >
          📕 去复习错题本 ({{ learning.wrongQuizIds.length }} 题) →
        </RouterLink>
      </div>

      <div v-if="bookmarkedEntries.length" class="pill-group">
        <RouterLink
          v-for="item in bookmarkedEntries"
          :key="item.id"
          :to="item.to"
          class="subview-pill"
        >
          ★ {{ item.kind }} · {{ item.label }}
        </RouterLink>
      </div>
    </section>

    <!-- 2. 当前方向 7 大核心模块全景路线图 -->
    <section class="card" aria-label="系统化课程路线图">
      <div class="section-header">
        <div>
          <h3>{{ activeTrack.label }} · 7 步通关路线图</h3>
          <p>按认识规律编排：心智切换 → 语言建模 → 异步并发 → 工程化 → 框架核心 → 状态与存储 → 联调部署。</p>
        </div>
        <button
          type="button"
          class="primary"
          @click="chooseAndStart(learning.direction)"
        >
          进入沉浸式课堂 →
        </button>
      </div>

      <div class="roadmap-grid">
        <article
          v-for="mod in activeTrack.modules"
          :key="mod.id"
          class="roadmap-mod-card"
        >
          <div class="roadmap-mod-head">
            <strong>{{ mod.title }}</strong>
            <span class="mod-pill">
              {{ mod.lessons.filter(l => learning.isCompleted(l.id)).length }}/{{ mod.lessons.length }}
            </span>
          </div>
          <p class="roadmap-mod-desc">{{ mod.summary }}</p>
          <div class="roadmap-lessons">
            <button
              v-for="les in mod.lessons"
              :key="les.id"
              type="button"
              class="lesson-chip"
              :class="{ 'is-done': learning.isCompleted(les.id) }"
              @click="chooseAndStart(learning.direction, les.id)"
            >
              <span class="stage-badge" :class="'stage-' + les.stage">{{ les.stage }}</span>
              <span class="lesson-chip-title">{{ les.title }}</span>
              <span v-if="learning.isCompleted(les.id)" class="check-dot">✓</span>
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- 3. 按需查阅与动手实操快捷矩阵（查 / 看 / 练） -->
    <section class="quick-modes-grid" aria-label="快速查阅与实验室入口">
      <RouterLink to="/cheatsheet" class="mode-card">
        <span class="mode-tag">查 · 一行速查 & 契约推导</span>
        <strong>一行式速查表 & JSON 契约代码生成器</strong>
        <p>3 秒查对岸等价语法，或粘贴 JSON 即时并排生成 TS Interface 与 Java 17 Record / Entity。</p>
      </RouterLink>

      <RouterLink to="/engineering" class="mode-card">
        <span class="mode-tag">看 · 工程与架构</span>
        <strong>Vue 工程化 ↔ Spring 工程化</strong>
        <p>交互式双目录树联动、package.json vs pom.xml、Vite vs Maven 生命周期与部署。</p>
      </RouterLink>

      <RouterLink to="/guide" class="mode-card">
        <span class="mode-tag">看 · 真实源码</span>
        <strong>{{ projectFiles.length }} 个真实仓库源码并排走读</strong>
        <p>直接读取当前项目前后端真实代码，动态行号高亮 DTO、拦截器、事务与测试。</p>
      </RouterLink>

      <RouterLink to="/playground" class="mode-card">
        <span class="mode-tag">练 · 在线沙盒 & 链路</span>
        <strong>可改可跑双端沙盒 & 6 阶段请求实验室</strong>
        <p>在浏览器直接修改运行 JS/TS 对照 Java 输出，或触发 400/409 透视全链路 SQL。</p>
      </RouterLink>
    </section>

    <!-- 4. 初学者必解：跨端黑魔法拆解 -->
    <section class="card" aria-label="初学者必解：框架黑魔法拆解">
      <div class="section-header">
        <div>
          <h3>初学者高频困惑：跨端“黑魔法”一针见血拆解</h3>
          <p>刚看对岸代码觉得“怎么没调用就自动跑了？”——先点开这几个机制建立直觉。</p>
        </div>
        <div class="pill-group" role="tablist">
          <button
            type="button"
            :aria-pressed="magicTab === 'fe-to-be'"
            @click="switchMagicTab('fe-to-be')"
          >
            前端看后端必问 ({{ feToBeQuestions.length }})
          </button>
          <button
            type="button"
            :aria-pressed="magicTab === 'be-to-fe'"
            @click="switchMagicTab('be-to-fe')"
          >
            后端看前端必问 ({{ beToFeQuestions.length }})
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

    <!-- 5. 精选权威学习站与版本演进对比 -->
    <section class="card" aria-label="权威延伸学习站点与跨版本对比">
      <div class="section-header" style="margin-bottom: 0.85rem;">
        <div>
          <h3>🌐 精选权威学习站 & Vue 2/3 各版本差异对比</h3>
          <p>本站聚焦主流实战体系；若需深挖 ES6/JS 底层或查阅 Vue 2 ↔ Vue 3 各大小版本演进，推荐直达以下经典站点。</p>
        </div>
        <RouterLink
          class="nav-link"
          :to="{ path: '/guide', query: { tab: 'resources' } }"
        >
          查看全部 {{ externalResources.length }} 个名站与 Vue 3.0~3.5 演进表 →
        </RouterLink>
      </div>

      <div class="ext-links-grid">
        <a
          v-for="ext in featuredExternals"
          :key="ext.id"
          :href="ext.url"
          target="_blank"
          rel="noopener noreferrer"
          class="ext-mini-card"
        >
          <div class="ext-mini-top">
            <span class="stage-badge stage-L1">{{ ext.badge }}</span>
            <span class="side-badge">↗</span>
          </div>
          <strong>{{ ext.title }}</strong>
          <span>{{ ext.bestFor }}</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-stack {
  display: grid;
  gap: 1.25rem;
}

.role-card {
  padding: 1.2rem;
  border-radius: 13px;
  border: 1.5px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.role-card:hover {
  border-color: var(--green-border);
}

.role-card.is-active-role {
  border-color: var(--green);
  background: color-mix(in srgb, var(--green-soft) 42%, var(--paper));
}

.role-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.role-stat {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.role-card h3 {
  margin: 0;
  font-size: 1.18rem;
}

.role-desc {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
  line-height: 1.55;
}

.progress-track {
  height: 6px;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
  margin: 0.15rem 0;
}

.progress-fill {
  height: 100%;
  background: var(--green);
  transition: width 0.25s ease;
}

.role-actions {
  margin-top: auto;
  padding-top: 0.25rem;
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.roadmap-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.95rem;
}

.roadmap-mod-card {
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
  overflow: hidden;
}

.roadmap-mod-card:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.roadmap-mod-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
  min-width: 0;
}

.mod-pill {
  font-size: 0.75rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: var(--paper);
  border: 1px solid var(--line);
  color: var(--muted);
  flex-shrink: 0;
}

.roadmap-mod-desc {
  margin: 0;
  font-size: 0.84rem;
  color: var(--muted);
}

.roadmap-lessons {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: auto;
  min-width: 0;
}

.roadmap-mod-card:last-child:nth-child(odd) .roadmap-lessons {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.lesson-chip {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.44rem 0.65rem;
  background: var(--paper);
  font-size: 0.85rem;
  text-align: left;
}

.lesson-chip.is-done {
  border-color: var(--green-border);
}

.lesson-chip-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quick-modes-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.9rem;
}

.mode-card {
  padding: 1.05rem;
  border-radius: 13px;
  border: 1px solid var(--line);
  background: var(--paper);
  box-shadow: var(--shadow);
  text-decoration: none;
  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  transition: border-color 0.15s ease, transform 0.12s ease;
}

.mode-card:hover {
  border-color: var(--green);
  transform: translateY(-1px);
}

.mode-tag {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--green);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.mode-card p {
  margin: 0;
  font-size: 0.84rem;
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

.ext-links-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.ext-mini-card {
  padding: 0.85rem 0.95rem;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: var(--surface);
  text-decoration: none;
  color: var(--ink);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  transition: border-color 0.15s ease;
}

.ext-mini-card:hover {
  border-color: var(--green);
}

.ext-mini-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ext-mini-card strong {
  font-size: 0.9rem;
}

.ext-mini-card span:last-child {
  font-size: 0.8rem;
  color: var(--muted);
}

@media (max-width: 1024px) {
  .quick-modes-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .magic-split,
  .quick-modes-grid,
  .roadmap-grid,
  .ext-links-grid,
  .roadmap-mod-card:last-child:nth-child(odd) .roadmap-lessons {
    grid-template-columns: 1fr;
  }
}
</style>
