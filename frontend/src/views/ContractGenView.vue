<script setup lang="ts">
import { computed, ref } from 'vue'
import { syntaxTopics } from '@/data/syntaxTopics'
import {
  contractPresets,
  generateContractFromJson,
  type ContractPreset,
  type JavaTargetMode,
  type TsTargetMode,
} from '@/utils/contractGenerator'
import CodeBlock from '@/components/CodeBlock.vue'
import DualCodeCompare from '@/components/DualCodeCompare.vue'

const activePresetId = ref(contractPresets[0].id)
const rootName = ref(contractPresets[0].rootName)
const rawJson = ref(contractPresets[0].json)
const tsMode = ref<TsTargetMode>('interface')
const javaMode = ref<JavaTargetMode>('record')
const showApiSkeleton = ref(false)

function loadPreset(preset: ContractPreset) {
  activePresetId.value = preset.id
  rootName.value = preset.rootName
  rawJson.value = preset.json
}

function formatJsonInput() {
  try {
    rawJson.value = JSON.stringify(JSON.parse(rawJson.value), null, 2)
  } catch {
    // Keep user text as-is when invalid JSON so error banner guides them
  }
}

const generated = computed(() =>
  generateContractFromJson(rawJson.value, rootName.value, javaMode.value),
)
</script>

<template>
  <section class="card" aria-label="JSON 跨端数据契约推导器">
    <div class="section-header">
      <div>
        <h2>JSON → TS Interface ↔ Java 17 Record / JPA Entity 推导器</h2>
        <p>
          粘贴任意接口 JSON 报文，即时并排生成符合主流规范的 TypeScript 类型契约与 Spring Boot 3 DTO / 实体类，并自动标注跨端类型陷阱。
        </p>
      </div>
      <div class="subview-switch" role="navigation" aria-label="语法查阅模式切换">
        <RouterLink to="/cheatsheet" class="subview-pill">⚡ 一行速查</RouterLink>
        <RouterLink to="/syntax" class="subview-pill">🗂 {{ syntaxTopics.length }} 张语法卡</RouterLink>
        <RouterLink to="/contract" class="subview-pill is-active">🔄 JSON 契约推导</RouterLink>
      </div>
    </div>

    <div class="gen-controls-bar">
      <div class="pill-group" role="group" aria-label="典型业务报文预设">
        <span class="muted-label">示例报文：</span>
        <button
          v-for="p in contractPresets"
          :key="p.id"
          type="button"
          class="preset-btn"
          :aria-pressed="activePresetId === p.id"
          @click="loadPreset(p)"
        >
          {{ p.label }}
        </button>
      </div>

      <div class="pill-group">
        <label class="inline-field">
          <span>类型名</span>
          <input v-model="rootName" maxlength="40" style="width: 11rem;" placeholder="如 TaskDto">
        </label>

        <div class="subview-switch" role="group" aria-label="TypeScript 代码生成形态">
          <button
            type="button"
            class="mode-btn"
            :aria-pressed="tsMode === 'interface'"
            @click="tsMode = 'interface'"
          >
            TS Interface
          </button>
          <button
            type="button"
            class="mode-btn"
            :aria-pressed="tsMode === 'zod'"
            @click="tsMode = 'zod'"
          >
            Zod 运行时校验
          </button>
        </div>

        <div class="subview-switch" role="group" aria-label="Java 代码生成形态">
          <button
            type="button"
            class="mode-btn"
            :aria-pressed="javaMode === 'record'"
            @click="javaMode = 'record'"
          >
            record DTO (@Valid)
          </button>
          <button
            type="button"
            class="mode-btn"
            :aria-pressed="javaMode === 'entity'"
            @click="javaMode = 'entity'"
          >
            JPA @Entity 实体
          </button>
        </div>
      </div>
    </div>

    <div class="json-editor-box">
      <div class="json-editor-head">
        <span>📥 输入 JSON 示例报文（支持小数金额、ISO 时间、null 可空字段与嵌套数组）</span>
        <button type="button" class="btn-xs" @click="formatJsonInput">格式化 JSON</button>
      </div>
      <textarea
        v-model="rawJson"
        class="json-textarea"
        rows="8"
        spellcheck="false"
        aria-label="输入 JSON 报文"
        @input="activePresetId = ''"
      />
    </div>

    <div v-if="!generated.ok" class="callout-error" role="alert">
      {{ generated.error }}
    </div>

    <template v-else>
      <div v-if="generated.insights.length" class="callout-warn" style="margin-top: 0.85rem;">
        <strong>🔍 智能跨端类型诊断（自动识别出的映射细节）：</strong>
        <ul class="insight-list">
          <li v-for="(tip, idx) in generated.insights" :key="idx">{{ tip }}</li>
        </ul>
      </div>

      <DualCodeCompare>
        <template #vue>
          <span class="side-badge">
            Frontend · {{ tsMode === 'interface' ? 'TypeScript Interface（编译期静态契约）' : 'Zod Schema（运行时校验 + 类型推导）' }}
          </span>
          <CodeBlock
            :source="tsMode === 'interface' ? generated.tsCode : generated.zodCode"
            language="typescript"
            :title="tsMode === 'interface' ? `${rootName || 'Model'}.ts` : `${rootName || 'Model'}.schema.ts`"
          />
        </template>
        <template #spring>
          <span class="side-badge">
            Backend · {{ javaMode === 'record' ? 'Java 17 Record + Jakarta Validation' : 'Spring Data JPA @Entity' }}
          </span>
          <CodeBlock :source="generated.javaCode" language="java" :title="`${rootName || 'Model'}.java`" />
        </template>
      </DualCodeCompare>

      <div style="margin-top: 0.9rem;">
        <button
          type="button"
          :aria-pressed="showApiSkeleton"
          @click="showApiSkeleton = !showApiSkeleton"
        >
          {{ showApiSkeleton ? '▾ 收起前后端 API 接口骨架' : '▸ 一键生成前后端 API 骨架（fetch ↔ @RestController）' }}
        </button>
      </div>

      <DualCodeCompare v-if="showApiSkeleton">
        <template #vue>
          <span class="side-badge">Frontend · TypeScript fetch 请求封装（含 8s 超时）</span>
          <CodeBlock :source="generated.apiTsCode" language="typescript" :title="`${rootName || 'Model'}Api.ts`" />
        </template>
        <template #spring>
          <span class="side-badge">Backend · Spring Boot 3 @RestController 端点骨架</span>
          <CodeBlock :source="generated.apiJavaCode" language="java" :title="`${rootName || 'Model'}Controller.java`" />
        </template>
      </DualCodeCompare>
    </template>
  </section>
</template>

<style scoped>
.gen-controls-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 0.85rem;
}

.muted-label {
  font-size: 0.82rem;
  color: var(--muted);
}

.preset-btn {
  font-size: 0.81rem;
  padding: 0.32rem 0.65rem;
}

.inline-field {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.83rem;
}

.mode-btn {
  border: 1px solid transparent;
  border-radius: 7px;
  padding: 0.28rem 0.6rem;
  font-size: 0.8rem;
}

.json-editor-box {
  border: 1px solid var(--code-border);
  border-radius: 10px;
  background: var(--code-bg);
  color: var(--code-ink);
  overflow: hidden;
}

.json-editor-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.42rem 0.85rem;
  border-bottom: 1px solid var(--code-border);
  background: rgba(255, 255, 255, 0.03);
  font-size: 0.79rem;
  color: #9eb5aa;
}

.btn-xs {
  padding: 0.18rem 0.52rem;
  font-size: 0.75rem;
  border-color: #364940;
  color: #cfe3d8;
}

.json-textarea {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--code-ink);
  padding: 0.7rem 0.85rem;
  resize: vertical;
  font: 0.84rem/1.55 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.json-textarea:focus-visible {
  outline: none;
}

.insight-list {
  margin: 0.35rem 0 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.25rem;
  font-size: 0.88rem;
}
</style>
