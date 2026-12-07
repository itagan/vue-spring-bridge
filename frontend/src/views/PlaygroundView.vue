<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { playgroundExperiments } from '@/data/playgroundPresets'
import { wrapJavaForPlayground } from '@/utils/codeRunner'
import CodeBlock from '@/components/CodeBlock.vue'
import InlineCodeRunner from '@/components/InlineCodeRunner.vue'

const activeExpId = ref(playgroundExperiments[0].id)
const javaCopied = ref(false)
const runnerKey = ref(0)

const currentExp = computed(
  () => playgroundExperiments.find(e => e.id === activeExpId.value) ?? playgroundExperiments[0],
)

function selectExp(id: string) {
  activeExpId.value = id
  runnerKey.value++
}

onMounted(() => {
  runnerKey.value++
})

async function copyJavaMain() {
  try {
    await navigator.clipboard.writeText(wrapJavaForPlayground(currentExp.value.javaCode))
    javaCopied.value = true
    setTimeout(() => {
      javaCopied.value = false
    }, 1600)
  } catch {
    javaCopied.value = false
  }
}
</script>

<template>
  <section class="split-workspace" aria-label="双端语言机制互动演练沙盒">
    <aside class="sidebar-panel">
      <div class="subview-switch three-subview-switch" role="navigation" aria-label="实验与测验模式切换">
        <RouterLink to="/lab" class="subview-pill">🔬 链路</RouterLink>
        <RouterLink to="/playground" class="subview-pill is-active">⚡ 沙盒</RouterLink>
        <RouterLink to="/quiz" class="subview-pill">🎯 测验</RouterLink>
      </div>

      <div class="sidebar-group-title" style="margin-top: 0;">6 大必做跨端机制实验</div>
      <button
        v-for="exp in playgroundExperiments"
        :key="exp.id"
        type="button"
        class="sidebar-btn"
        :aria-pressed="currentExp.id === exp.id"
        @click="selectExp(exp.id)"
      >
        <span>{{ exp.title }}</span>
        <span class="stage-badge stage-L2">{{ exp.badge }}</span>
      </button>
    </aside>

    <article class="card">
      <div class="section-header">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="stage-badge stage-L2">{{ currentExp.badge }}</span>
            <h2 style="margin: 0;">{{ currentExp.title }}</h2>
          </div>
          <p style="margin-top: 0.3rem;">🤔 实验课题：{{ currentExp.question }}</p>
        </div>

        <div class="pill-group">
          <button type="button" @click="copyJavaMain">
            {{ javaCopied ? '✓ 已复制完整 Main.java' : '复制完整 Main.java' }}
          </button>
          <a
            href="https://dev.java/playground/"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-link"
          >
            打开 Java 官方沙盒 ↗
          </a>
        </div>
      </div>

      <!-- 实时可改可跑沙盒（默认直接展开并自动运行！） -->
      <InlineCodeRunner
        :key="runnerKey"
        :initial-code="currentExp.jsCode"
        :java-code="currentExp.javaCode"
        :expected-java-output="currentExp.javaExpectedOutput"
        default-open
      />

      <div style="margin-top: 1rem;">
        <span class="side-badge" style="margin-bottom: 0.4rem;">☕ 对应的 Java 17 完整对比代码</span>
        <CodeBlock :source="currentExp.javaCode" language="java" title="Java 17 对照实现" />
      </div>

      <div class="callout-warn">
        <strong>💡 实验结论与防坑准则：</strong>{{ currentExp.insight }}
      </div>
    </article>
  </section>
</template>

<style scoped>
.three-subview-switch {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-bottom: 0.75rem;
}
</style>
