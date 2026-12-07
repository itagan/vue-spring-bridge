<script setup lang="ts">
import { cliCommands, legacyComparisons, moduleChecklist } from '@/data/guideMeta'
import { useLearningStore } from '@/stores/useLearningStore'

const learning = useLearningStore()
</script>

<template>
  <div style="display: grid; gap: 1.35rem;">
    <div>
      <h3 style="margin: 0 0 0.5rem;">存量老工程演进与阅读指南（Vue 2 ↔ Vue 3 / Spring Boot 2 ↔ 3）</h3>
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>对比项</th>
              <th>现代方案（本仓库采用）</th>
              <th>存量老项目常见方案</th>
              <th>迁移与阅读建议</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in legacyComparisons" :key="row.item">
              <td class="col-nowrap"><strong>{{ row.item }}</strong></td>
              <td>{{ row.modern }}</td>
              <td>{{ row.legacy }}</td>
              <td>{{ row.advice }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <h3 style="margin: 0 0 0.5rem;">前后端常用工程与调试命令速查</h3>
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>场景</th>
              <th>{{ learning.isVueFirst ? '前端 (npm / Vite / Vitest)' : '后端 (Maven / Spring Boot)' }}</th>
              <th>{{ learning.isVueFirst ? '后端 (Maven / Spring Boot)' : '前端 (npm / Vite / Vitest)' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cmd in cliCommands" :key="cmd.scene">
              <td class="col-nowrap"><strong>{{ cmd.scene }}</strong></td>
              <td><code>{{ learning.isVueFirst ? cmd.vueCmd : cmd.springCmd }}</code></td>
              <td><code>{{ learning.isVueFirst ? cmd.springCmd : cmd.vueCmd }}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div>
      <h3 style="margin: 0 0 0.5rem;">新增一个全栈业务模块的 6 步标准清单</h3>
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>顺序</th>
              <th>{{ learning.isVueFirst ? '前端（Vue 3 + TS + Pinia）' : '后端（Spring Boot）' }}</th>
              <th>{{ learning.isVueFirst ? '后端（Spring Boot）' : '前端（Vue 3 + TS + Pinia）' }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in moduleChecklist" :key="item.step">
              <td class="col-nowrap"><strong>{{ item.step }}</strong></td>
              <td>{{ learning.isVueFirst ? item.frontend : item.backend }}</td>
              <td>{{ learning.isVueFirst ? item.backend : item.frontend }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
