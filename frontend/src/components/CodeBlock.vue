<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import java from 'highlight.js/lib/languages/java'
import xml from 'highlight.js/lib/languages/xml'
import json from 'highlight.js/lib/languages/json'
import bash from 'highlight.js/lib/languages/bash'
import properties from 'highlight.js/lib/languages/properties'
import plaintext from 'highlight.js/lib/languages/plaintext'
import type { CodeLanguage } from '@/types/learning'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('java', java)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('json', json)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('properties', properties)
hljs.registerLanguage('plaintext', plaintext)

const props = withDefaults(
  defineProps<{
    source: string
    language?: CodeLanguage
    title?: string
    activeLine?: number
  }>(),
  {
    language: 'typescript',
    title: '',
    activeLine: 0,
  },
)

const preRef = ref<HTMLPreElement | null>(null)
const copied = ref(false)
const wrapLines = ref(false)
const expandedFull = ref(false)

/**
 * Highlights the full source with highlight.js and splits into per-line HTML
 * while preserving open <span> tags across line breaks.
 */
const highlightedLines = computed(() => {
  const html = hljs.highlight(props.source, {
    language: props.language,
    ignoreIllegals: true,
  }).value

  const rawLines = html.split('\n')
  const openTags: string[] = []
  return rawLines.map((line) => {
    const prefix = openTags.join('')
    const tagRegex = /<\/?span[^>]*>/g
    let match: RegExpExecArray | null
    while ((match = tagRegex.exec(line)) !== null) {
      if (match[0] === '</span>') {
        openTags.pop()
      } else {
        openTags.push(match[0])
      }
    }
    const suffix = '</span>'.repeat(openTags.length)
    return prefix + (line || ' ') + suffix
  })
})

function scrollToActiveLine() {
  if (!props.activeLine || !preRef.value) return
  const target = preRef.value.querySelector('.is-active') as HTMLElement | null
  if (target) {
    preRef.value.scrollTop = Math.max(0, target.offsetTop - preRef.value.offsetTop - 48)
  }
}

onMounted(scrollToActiveLine)
watch(() => props.activeLine, scrollToActiveLine)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.source)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div class="code-box">
    <div class="code-box-header">
      <span class="code-box-title">
        {{ title || language.toUpperCase() }}
        <span v-if="highlightedLines.length > 22" style="opacity: 0.7; margin-left: 0.35rem;">
          ({{ highlightedLines.length }} 行)
        </span>
      </span>
      <div v-if="source.trim() && source.trim() !== '无正文'" class="code-header-actions">
        <button
          v-if="highlightedLines.length > 22"
          type="button"
          class="code-copy-btn"
          :aria-pressed="expandedFull"
          @click="expandedFull = !expandedFull"
        >
          {{ expandedFull ? '收起高度' : '展开全高' }}
        </button>
        <button
          type="button"
          class="code-copy-btn"
          :aria-pressed="wrapLines"
          @click="wrapLines = !wrapLines"
        >
          {{ wrapLines ? '✓ 自动换行' : '换行' }}
        </button>
        <button
          type="button"
          class="code-copy-btn"
          @click="copyCode"
        >
          {{ copied ? '✓ 已复制' : '复制' }}
        </button>
      </div>
    </div>
    <pre
      ref="preRef"
      class="code-pre"
      :class="{ 'is-wrapped': wrapLines, 'is-expanded': expandedFull }"
      tabindex="0"
    ><code><span
      v-for="(lineHtml, idx) in highlightedLines"
      :key="idx"
      class="code-line"
      :class="{ 'is-active': activeLine === idx + 1 }"
    ><span class="line-num" aria-hidden="true">{{ idx + 1 }}</span><span v-html="lineHtml" /></span></code></pre>
  </div>
</template>

<style scoped>
.code-box {
  min-width: 0;
  max-width: 100%;
}

.code-box-header {
  flex-wrap: wrap;
  gap: 0.4rem 0.65rem;
}

.code-box-title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.code-header-actions {
  flex-wrap: wrap;
  flex-shrink: 0;
}

.code-pre {
  max-width: 100%;
}
</style>
