<script setup>
import { ref } from 'vue'
defineProps({ labels: { type: Array, required: true } })
const side = ref(0)
</script>

<template>
  <div class="code-switch choices" aria-label="代码栏">
    <button v-for="(label, index) in labels" :key="label" :aria-pressed="side === index" @click="side = index">{{ label }}</button>
  </div>
  <div class="comparison switchable" :class="{ 'show-second': side === 1 }"><slot /></div>
</template>
