<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { stackComparisons } from '@/data/stackComparisons'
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
const quizStage = ref<LearningStageFilter>('all')
const onlyUnpassedQuiz = ref(false)
const quizIndex = ref(0)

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

watch(
  () => learning.isVueFirst,
  (vueFirst) => {
    magicTab.value = vueFirst ? 'fe-to-be' : 'be-to-fe'
  },
)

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
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0
  return { done, total: ids.length, pct }
}

const feToBeQuestions = [
  {
    q: '1. 为什么 TaskRepository 是个空接口，没有实现类却能查数据库？',
    a: 'Spring Data JPA 在应用启动时，会扫描继承 JpaRepository 的接口并动态生成代理实现类，同时把方法名（如 findByDoneOrderByIdAsc）自动翻译为 SQL。前端无需手写 DAO，后端也只需声明接口签名。',
    lang: 'java' as const,
    code: `public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    // 无需写实现类！Spring 启动时自动生成代理并解析方法名生成 SQL
    List<TaskEntity> findByDoneOrderByIdAsc(boolean done);
}`,
  },
  {
    q: '2. 为什么 @Service 和 @RestController 不用自己 new 就能直接用？',
    a: '这叫 IoC（控制反转）与 DI（依赖注入）。Spring 启动时自动把标有 @Service / @Repository / @RestController 的类实例化为单例 Bean 放进容器，看到构造器需要 TaskService，就自动传进去——类似前端用 Pinia useTaskStore() 获取全局唯一实例。',
    lang: 'java' as const,
    code: `@RestController
public class TaskController {
    private final TaskService service;
    // Spring 自动从容器找到 TaskService 单例注入，无需手动 new TaskService(...)
    public TaskController(TaskService service) { this.service = service; }
}`,
  },
  {
    q: '3. 为什么 DTO 里有的写 boolean，有的写 Boolean（首字母大写）？',
    a: 'JS 只有一种 boolean；Java 的基本类型 boolean 不能为 null（默认 false），而包装类型 Boolean 可以为 null。在 PATCH 部分更新接口（UpdateTaskRequest）中，用 Boolean done 才能区分“前端没传 done（null，保留原值）”和“前端传了 done: false”。',
    lang: 'java' as const,
    code: `public record UpdateTaskRequest(
    String title,    // 未传则为 null（不改标题）
    Boolean done,    // 用包装类 Boolean 允许为 null；若用 boolean 则默认变 false！
    TaskPriority priority
) {}`,
  },
  {
    q: '4. Java 里的 record 和 Task::done 是什么语法？',
    a: 'record 是 Java 17 的不可变数据类（自动生成构造器、getter、equals、toString），最适合做 HTTP DTO；Task::done 是方法引用，等价于 JS 的 task => task.done。',
    lang: 'java' as const,
    code: `public record TaskResponse(long id, String title, boolean done) {}
// Task::done 等价于 task -> task.done()
var doneTitles = tasks.stream().filter(Task::done).map(Task::title).toList();`,
  },
]

const beToFeQuestions = [
  {
    q: '1. 为什么 TS 代码里要写 tasks.value，而 <template> 里直接写 tasks？',
    a: 'JavaScript 的原始值（string/number/boolean）和数组引用不能被拦截监听，Vue 3 用 ref() 把它们包成 { value: ... } 对象。在 <script> 中读写必须通过 .value 触发 Proxy 响应式追踪；而在 <template> 模板中 Vue 会自动帮你解包，省略 .value。',
    lang: 'typescript' as const,
    code: `const count = ref(0)
function inc() { count.value++ } // script 里必须写 .value
// <template> 里直接写 {{ count }}，无需 {{ count.value }}`,
  },
  {
    q: '2. 模板里的 :disabled、@submit.prevent、v-model 是什么？',
    a: '它们不是原生 HTML，而是 Vue 编译器指令：冒号 :attr="expr" 是动态属性绑定；@event.prevent 是事件监听并自动调用 e.preventDefault()；v-model 是 :value + @input 的双向绑定语法糖。',
    lang: 'xml' as const,
    code: `<form @submit.prevent="handleCreate">
  <input v-model="newTitle" :disabled="store.pending" />
  <button type="submit" :disabled="store.pending">新增</button>
</form>`,
  },
  {
    q: '3. 为什么 TypeScript 写了 interface，浏览器运行时却读取不到？',
    a: '与 Java 的 class/reflection 不同，TypeScript 的类型只存在于开发和编译阶段（vue-tsc 检查），打包为 JS 后会被完全擦除。所以来自后端的 JSON 仍需做运行时校验，不能指望 TS interface 自动拦截非法数据。',
    lang: 'typescript' as const,
    code: `export interface Task { id: number; title: string; done: boolean }
// 编译成 JS 后 interface Task 彻底消失，运行时只剩普通 JS 对象`,
  },
  {
    q: '4. <style scoped> 和 package.json 的 dependencies / devDependencies 有何区别？',
    a: '<style scoped> 会给当前组件的 DOM 和 CSS 选择器自动加上唯一 data-v-xxx 属性，防止样式污染其他页面（类似 Java 的包作用域封装）。package.json 中 dependencies 会打包进最终产物（如 vue、pinia），devDependencies 只在开发/构建/测试时使用（如 vite、vitest、typescript）。',
    lang: 'json' as const,
    code: `{
  "dependencies": { "vue": "^3.5.13", "pinia": "^3.0.1" },
  "devDependencies": { "typescript": "^5.8.2", "vitest": "^3.0.8" }
}`,
  },
]

const activeQuestions = computed(() =>
  magicTab.value === 'fe-to-be' ? feToBeQuestions : beToFeQuestions,
)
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
              L1 入门：先看基础语法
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
              L1 入门：先看技术栈对照
            </button>
            <button type="button" @click="startPath('java-to-vue', 'L2', '/guide')">
              L2 进阶：对照真实源码
            </button>
            <button type="button" @click="startPath('java-to-vue', 'L3', '/lab')">
              L3 实战：跑通请求链路
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="card" aria-label="初学者必解：框架黑魔法拆解">
      <div class="section-header">
        <div>
          <h3>初学者必解：跨端“黑魔法”拆解</h3>
          <p>把初学另一端时最容易产生“为什么这样写就能跑”的困惑一次讲透。</p>
        </div>
        <div class="pill-group" role="tablist">
          <button
            type="button"
            :aria-pressed="magicTab === 'fe-to-be'"
            @click="magicTab = 'fe-to-be'"
          >
            前端学后端必问 (4)
          </button>
          <button
            type="button"
            :aria-pressed="magicTab === 'be-to-fe'"
            @click="magicTab = 'be-to-fe'"
          >
            后端学前端必问 (4)
          </button>
        </div>
      </div>

      <div class="magic-grid">
        <article v-for="item in activeQuestions" :key="item.q" class="magic-card">
          <strong>{{ item.q }}</strong>
          <p>{{ item.a }}</p>
          <CodeBlock :source="item.code" :language="item.lang" />
        </article>
      </div>
    </section>

    <section class="card" aria-label="分阶段能力闯关自测">
      <div class="section-header">
        <div>
          <h3>分阶段能力闯关自测（{{ passedQuizCount }} / {{ stageQuizzes.length }} 已通过）</h3>
          <p>汇总全站核心对比与语法陷阱题，检验自己是否真正理解前后端差异。</p>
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

.magic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.magic-card {
  padding: 1rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}

.magic-card p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}

@media (max-width: 900px) {
  .magic-grid {
    grid-template-columns: 1fr;
  }
}
</style>
