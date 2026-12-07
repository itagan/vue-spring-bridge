export interface ExternalResource {
  id: string
  category: 'js-ts' | 'vue-diff' | 'java-spring'
  title: string
  badge: string
  url: string
  description: string
  bestFor: string
}

export interface VersionMilestone {
  version: string
  headline: string
  keyFeatures: string
}

export const vue3MinorMilestones: VersionMilestone[] = [
  {
    version: 'Vue 2.x → 2.7',
    headline: 'Object.defineProperty 与 Options API 时代',
    keyFeatures: 'data/methods/computed 选项式组织；2.7 作为末代过渡版向后移植了基础 Composition API。',
  },
  {
    version: 'Vue 3.0 / 3.1',
    headline: 'Proxy 响应式重构 + TypeScript 重写底座',
    keyFeatures: '支持多根节点 Fragment、<Teleport>、<Suspense> 与 Tree-shaking，但早期 setup() 需手写 return。',
  },
  {
    version: 'Vue 3.2（普及拐点）',
    headline: '<script setup> 编译期语法糖正式定型',
    keyFeatures: '顶层变量/函数直通模板免 return，推出 defineProps / defineEmits 与高性能 v-memo 指令。',
  },
  {
    version: 'Vue 3.3',
    headline: 'TypeScript 复杂类型与泛型组件突破',
    keyFeatures: '宏内支持导入外部 TS 接口、泛型组件 <script setup generic="T">、新增 defineOptions 与 defineSlots。',
  },
  {
    version: 'Vue 3.4',
    headline: '模板解析器提速 2 倍 + defineModel 稳定',
    keyFeatures: '父子双向绑定由繁琐的 props + update:modelValue 简化为一行 const model = defineModel()。',
  },
  {
    version: 'Vue 3.5（当前主流）',
    headline: '响应式内存立降 56% + Props 响应式解构',
    keyFeatures: 'const { count = 0 } = defineProps<Props>() 解构后直接保持响应性（告别 withDefaults/toRefs），新增 useTemplateRef() 与 useId()。',
  },
]

export const externalResources: ExternalResource[] = [
  // 1. JS / ES6 / TS 经典站点
  {
    id: 'res-js-info',
    category: 'js-ts',
    title: '现代 JavaScript 教程（zh.javascript.info）',
    badge: '口碑神站',
    url: 'https://zh.javascript.info/',
    description:
      '全球公认质量最高的现代 JS 在线中文教程，从基础类型、闭包原型、EventLoop / Promise 到浏览器 DOM 与 Fetch 网络请求循序渐进。',
    bestFor: '后端转前端系统打牢 JS 语言底层与异步运行机制',
  },
  {
    id: 'res-ruanyifeng-es6',
    category: 'js-ts',
    title: '阮一峰《ECMAScript 6 入门教程》',
    badge: '国内必读经典',
    url: 'https://es6.ruanyifeng.com/',
    description:
      '中文社区影响最广的开源免费电子书，透彻拆解 let/const、解构赋值、箭头函数、Symbol、Proxy、Promise、async/await 与 ES Module。',
    bestFor: '随时按章节精读现代 ES6+ 每一个语法特性的设计细节与边界情况',
  },
  {
    id: 'res-wangdoc-ts',
    category: 'js-ts',
    title: '阮一峰《TypeScript 教程》（网道 WangDoc）',
    badge: 'TS 系统开源书',
    url: 'https://wangdoc.com/typescript/',
    description:
      '延续 ES6 教程的清晰文风，全面覆盖 TypeScript 类型系统、接口、泛型、类型运算符、模块声明与 tsconfig 编译配置。',
    bestFor: '有 Java 强类型基础的开发者快速吃透 TS 结构类型与类型体操基础',
  },
  {
    id: 'res-mdn-js',
    category: 'js-ts',
    title: 'MDN Web Docs · JavaScript 权威参考',
    badge: '标准 API 字典',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript',
    description:
      'Web 标准最权威的百科字典，提供所有内置对象（Array、Map、Set、Date、Intl）的方法签名、浏览器兼容性表与交互示例。',
    bestFor: '日常写代码查某个原生 API 的准确参数、返回值与是否原地修改原数组',
  },

  // 2. Vue 2 / Vue 3 官方对比与开源版本差异项目
  {
    id: 'res-vue-official',
    category: 'vue-diff',
    title: 'Vue 3 官方中文文档（自带选项式 ↔ 组合式切换）',
    badge: '官方主站',
    url: 'https://cn.vuejs.org/guide/introduction.html',
    description:
      '官方指南左上角内置「API 风格偏好：选项式 (Vue 2 风格) / 组合式 (<script setup>)」全局切换开关，同一章节一键切换两种写法对照！',
    bestFor: '直观对比同一个知识点在传统选项式与现代组合式下的官方标准写法',
  },
  {
    id: 'res-vue3-migration',
    category: 'vue-diff',
    title: 'Vue 3 官方迁移指南（Vue 2 → Vue 3 差异大全）',
    badge: '官方对比指南',
    url: 'https://v3-migration.vuejs.org/zh/',
    description:
      'Vue 官方出品的跨大版本对比手册，完整梳理新增特性（Composition API、Teleport、Fragments）与全部非兼容变更（v-model、生命周期等）。',
    bestFor: '维护过老项目或需要一次性厘清 Vue 2 与 Vue 3 全部差异边界的开发者',
  },
  {
    id: 'res-component-party',
    category: 'vue-diff',
    title: 'Component Party（开源跨版本 Vue 2 vs Vue 3 代码并排对比）',
    badge: '高星开源项目',
    url: 'https://component-party.dev/',
    description:
      'GitHub 知名开源项目（matschik/component-party），可在页面顶部同时勾选 Vue 2 与 Vue 3（及 React/Svelte），按状态、Props、事件、插槽逐项并排对比代码！',
    bestFor: '一秒钟并排看清同一个 UI 组件在 Vue 2、Vue 3 与其他前端框架里的代码差异',
  },
  {
    id: 'res-vue-changelog',
    category: 'vue-diff',
    title: 'vuejs/core 官方版本演进记录（3.0 → 3.5 Release Notes）',
    badge: 'GitHub 开源仓库',
    url: 'https://github.com/vuejs/core/blob/main/CHANGELOG.md',
    description:
      'Vue 3 核心仓库的完整大小版本更新日志与官方博客（blog.vuejs.org），记录从 3.2 <script setup>、3.4 defineModel 到 3.5 Props 解构的演进脉络。',
    bestFor: '追踪 Vue 3 各个次版本（Minor Release）引入的新宏与性能优化细节',
  },

  // 3. Java 17+ & Spring Boot 官方与版本对比站点
  {
    id: 'res-java-almanac',
    category: 'java-spring',
    title: 'Java Version Almanac（Java 8 → 17 → 21 各版本差异对比）',
    badge: 'Java 版本对比站',
    url: 'https://javaalmanac.io/',
    description:
      'Java 社区最知名的跨版本特性与 API Diff 检索站点，可任选两个 JDK 版本（如 8 vs 17 或 17 vs 21）直观查看新增语法与废弃 API。',
    bestFor: '前端学 Java 或老 JDK 开发者一眼分清哪些语法属于 Java 17 现代基线',
  },
  {
    id: 'res-dev-java',
    category: 'java-spring',
    title: 'Dev.java（Oracle 官方现代 Java 教程与在线 Playground）',
    badge: 'Java 官方网站',
    url: 'https://dev.java/learn/',
    description:
      'Oracle 官方打造的现代化 Java 学习门户，涵盖 Record、Stream、模式匹配等现代语法教程，并附带免安装浏览器沙盒（dev.java/playground）。',
    bestFor: '不装本地环境直接在浏览器验证 Java 17+ 代码片段与标准库用法',
  },
  {
    id: 'res-spring-guides',
    category: 'java-spring',
    title: 'Spring 官方实战指南（spring.io/guides）',
    badge: 'Spring 官方',
    url: 'https://spring.io/guides',
    description:
      '每篇聚焦一个真实生产场景（构建 REST 服务、访问 JPA 数据、表单校验、Spring Security），15~30 分钟即可从零跑通标准示例。',
    bestFor: '学完本站主线后，按具体业务模块快速查阅 Spring 官方最佳实践',
  },
  {
    id: 'res-spring-wiki',
    category: 'java-spring',
    title: 'Spring Boot 官方 Release Notes 与升级对比 Wiki',
    badge: '版本演进手册',
    url: 'https://github.com/spring-projects/spring-boot/wiki',
    description:
      'Spring Boot 官方 GitHub Wiki，集中收录了 2.x → 3.x 以及 3.0~3.5 各个小版本的配置变更、新特性与迁移注意事项。',
    bestFor: '查阅 Spring Boot 各大小版本之间的配置属性变化与依赖升级说明',
  },
]
