<script setup>
import { onMounted, ref } from 'vue'
const props = defineProps({ source: { type: String, required: true }, line: Number, focusOnMount: Boolean })
const block = ref(null)
const message = ref('')
onMounted(() => {
  if (!props.line && !props.focusOnMount) return
  const target = block.value.querySelector('.active-line')
  if (target) block.value.scrollTop = target.getBoundingClientRect().top - block.value.getBoundingClientRect().top - 32
  if (block.value.getClientRects().length) block.value.focus()
})
async function copy() {
  try {
    await navigator.clipboard.writeText(props.source)
    message.value = '已复制'
  } catch {
    message.value = '复制失败，请手动选择代码'
  }
}
</script>

<template>
  <div class="code-toolbar"><button @click="copy">复制代码</button><span role="status">{{ message }}</span></div>
  <pre ref="block" aria-label="源码" tabindex="0" class="excerpt"><code><span v-for="(text, index) in source.split('\n')" :key="index" class="code-line" :class="{ 'active-line': line === index + 1 }"><span class="line-number" aria-hidden="true">{{ index + 1 }}</span>{{ text }}</span></code></pre>
</template>
