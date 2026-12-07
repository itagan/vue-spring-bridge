<script setup lang="ts">
import { cliCommands, coreAnnotationMap, moduleChecklist } from '@/data/guideMeta'
import { useLearningStore } from '@/stores/useLearningStore'

const learning = useLearningStore()
</script>

<template>
  <div style="display: grid; gap: 1.35rem;">
    <div>
      <h3 style="margin: 0 0 0.5rem;">主流全栈高频注解与组合式宏对位速查（Vue 3 × Spring Boot 3）</h3>
      <div class="table-scroll">
        <table class="compare-table" style="margin-top: 0;">
          <thead>
            <tr>
              <th>架构层次</th>
              <th>{{ learning.isVueFirst ? 'Vue 3 + TS 宏与 API（前端）' : 'Spring Boot 3 + Java 17 注解（后端）' }}</th>
              <th>{{ learning.isVueFirst ? 'Spring Boot 3 + Java 17 注解（后端）' : 'Vue 3 + TS 宏与 API（前端）' }}</th>
              <th>核心职责说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in coreAnnotationMap" :key="row.layer">
              <td class="col-nowrap"><strong>{{ row.layer }}</strong></td>
              <td><code>{{ learning.isVueFirst ? row.vueMacro : row.springAnno }}</code></td>
              <td><code>{{ learning.isVueFirst ? row.springAnno : row.vueMacro }}</code></td>
              <td>{{ row.usage }}</td>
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
              <th>{{ learning.isVueFirst ? '前端 (npm / Vite / Vitest)' : '后端 (Maven / Spring Boot 3)' }}</th>
              <th>{{ learning.isVueFirst ? '后端 (Maven / Spring Boot 3)' : '前端 (npm / Vite / Vitest)' }}</th>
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
              <th>{{ learning.isVueFirst ? '前端（Vue 3 + TS + Pinia）' : '后端（Spring Boot 3 + Java 17）' }}</th>
              <th>{{ learning.isVueFirst ? '后端（Spring Boot 3 + Java 17）' : '前端（Vue 3 + TS + Pinia）' }}</th>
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
