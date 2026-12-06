export const engineeringTopics = [
  {
    id: 'structure', title: '项目结构',
    rows: [
      ['从哪里启动', 'index.html → src/main.js → App.vue。Vite 提供开发服务器，浏览器挂载根组件。', 'BridgeApplication.java → Spring 容器 → HTTP 服务。应用类放在业务包的上层，让组件扫描覆盖子包。'],
      ['小工程怎么放', '本仓库在 frontend/src/ 放页面、组件和请求模块。先从 main.js 进入，再找 TaskDemo.vue 与 api.js。', '本仓库在 backend/src/main/java/learn/bridge/ 放 Controller、Service、Repository 和 Task，配置位于 src/main/resources/。'],
      ['业务多了怎么放', '按功能聚合。例如 src/features/tasks/ 下放 TaskList.vue、useTasks.js、taskApi.js。跨业务共用的按钮留在 src/components/。', '按业务包聚合。例如 learn.bridge.task 下放 TaskController、TaskService、TaskRepository，需要时增加 dto 子包。'],
      ['测试和资源位置', '组件测试可放同目录 TaskList.spec.js，浏览器流程可放 tests/e2e/。需要打包的图片放 src/assets/，原样发布的文件放 public/。', 'Maven 默认从 src/test/java/ 编译测试，从 src/test/resources/ 读测试资源。应用配置放 src/main/resources/。'],
    ],
    pair: '应用启动',
  },
  {
    id: 'naming', title: '命名与文件位置',
    rows: [
      ['界面与请求入口', '组件名用 PascalCase，例如 TaskDemo.vue。按路由组织时，页面可放 src/views/TasksPage.vue。', '类名用 PascalCase，例如 TaskController.java。公共顶层类型名要与文件名一致，包名用小写。'],
      ['提取复用逻辑', '响应式逻辑可抽成 useTasks.js，纯 HTTP 调用可命名为 taskApi.js。放在任务模块旁，确有跨页复用时再上移。', '业务操作放 TaskService.java，数据库或内存访问放 TaskRepository.java。用 listTasks、createTask 等动词命名操作。'],
      ['请求与响应命名', '用 task、tasks、isLoading 表达数据和状态。createTask 接收待提交数据，调用方通过响应区分成功和失败。', '请求模型可用 CreateTaskRequest，返回模型可用 TaskResponse。当前示例用 Controller 内的 CreateTask 和独立 Task record。'],
    ],
    pair: 'HTTP 契约',
  },
  {
    id: 'style', title: '代码风格',
    rows: [
      ['阅读单位', '单文件组件把 script、template、style 放在一起。项目使用 <script setup>，模板尽量只保留展示逻辑。', '一个公开类型一个同名文件。Controller 写 HTTP 绑定与校验，Service 编排业务规则，Repository 管数据读写。'],
      ['格式与表达', '仓库示例用两空格、单引号和省略分号。不可重新赋值的变量优先用 const。', '仓库示例用四空格和语句分号。DTO 字段固定时可用 record，业务方法通过类型和名字表达输入输出。'],
      ['数据流', '父组件传 props，子组件通过事件通知父组件。可计算的显示值用 computed 表达，避免保存两份状态。', '依赖通过构造器传入，Servlet 请求中的临时数据用局部变量。共享存储要明确并发规则，本例 Repository 的写入由 synchronized 保护。'],
    ],
    pair: '表单与校验',
  },
  {
    id: 'practice', title: '编码建议',
    rows: [
      ['新增一个任务功能', '先定义表单字段和加载、成功、失败状态。把 fetch 放进请求模块，组件用结果更新页面。', '先定 HTTP 路径、请求模型和状态码。Controller 接收与校验，Service 处理业务规则，Repository 保存结果。'],
      ['以改标题为例', '表单维护草稿标题，提交期间禁用重复操作。成功后用服务端返回的记录更新视图，失败时显示消息。', 'PATCH 只更新指定字段，缺失字段保留原值。后端独立校验标题，找不到对应任务返回 404。'],
      ['排查请求失败', '先看浏览器 Network 的 method、URL、JSON 和状态码，再确认 UI 有处理 response.ok 与空响应。', '先确认端口和 Controller 映射，再检查参数绑定、校验和 Service。用 HTTP 请求复现并读服务端日志。'],
      ['配置与边界', '浏览器可读取前端构建配置。公开 API 地址可以放前端环境变量，密钥留在服务端。', '应用端口等默认值放 application.properties，用部署环境覆盖。控制响应字段和错误消息，避免把内部异常直接展示给用户。'],
    ],
    pair: 'HTTP 契约',
  },
  {
    id: 'tools', title: '工具与命令',
    rows: [
      ['初始化', 'create-vue 创建 Vue 工程，可按需求选择 Router、Pinia 或测试工具。本例使用 Vue 3、Vite 和 npm。', 'Spring Initializr 生成工程骨架，选择 Java 和 Maven，再添加 Web、Validation 等依赖。'],
      ['依赖与构建', 'package.json 声明依赖和脚本，package-lock.json 锁定依赖图。npm ci 安装，npm run build 生成 dist/。', 'pom.xml 声明依赖、插件与 Java 版本。mvn package 执行生命周期并生成 target/ 下的 JAR。'],
      ['写代码与排查', 'VS Code 配合 Vue - Official；浏览器 Network 检查 HTTP，Vue Devtools 查看组件和状态。', 'IntelliJ IDEA 或 VS Code Java 扩展；用 JVM 调试器、应用日志和 curl 检查请求及各层调用。'],
      ['格式化与测试', '可选 ESLint 做静态检查、Prettier 统一格式。Vitest 测模块或组件，Playwright 测浏览器流程。', '可选 Checkstyle 检查风格、Spotless 执行格式化。JUnit 测业务逻辑，MockMvc 验证 MVC 层的绑定和状态码。'],
    ],
    pair: '依赖与构建',
  },
  {
    id: 'dependencies', title: '常用依赖',
    rows: [
      ['先查项目已用什么', '本例的运行依赖是 vue，构建依赖是 vite 和 @vitejs/plugin-vue。在 TaskDemo.vue 用 import { ref, computed } from "vue"。npm ls --depth=0 看直接依赖，npm ci 按锁文件安装。', '本例声明 spring-boot-starter-web 和 spring-boot-starter-validation。前者提供 MVC 与 Jackson 等依赖，后者提供 Bean Validation 实现。用 mvn -f backend/pom.xml dependency:tree 看解析后的依赖树。'],
      ['安装与版本', '运行依赖用 npm install <包名>，仅供构建或测试的包用 npm install -D <包名>。把 package.json 和 package-lock.json 一起提交。', '在 pom.xml 写 groupId 和 artifactId。Spring Boot 父 POM 管理的依赖可以省略 version，测试库可用 test scope。Maven 的版本管理和 npm 锁文件承担不同职责。'],
      ['路由与 HTTP', 'Vue Router 处理浏览器页面路由，安装 vue-router 后通过 createRouter 注册路由。本例用原生 fetch；需要 Axios 实例或拦截器时可安装 axios，再用 axios.get 请求。', 'spring-boot-starter-web 支持 @RestController 与 @GetMapping。调用其他服务可用 Spring RestClient。页面路由和 HTTP 路由分别运行在浏览器和服务端。'],
      ['状态与存储', '跨页面共享状态可选 Pinia：app.use(createPinia()) 后用 defineStore 定义 store。只在一个组件使用的数据先用 ref。', '需要关系数据库时可加 spring-boot-starter-data-jpa 与 JDBC 驱动，再定义 JpaRepository。本例使用内存 Repository；Pinia 管界面状态，JPA 管数据库存储。'],
      ['校验与序列化', '外部 JSON 可用 Zod 做 schema 校验，例如 z.object({ done: z.boolean() }).safeParse(value)。安装 zod 后通过 import { z } from "zod" 引用。', 'HTTP DTO 可用 @Valid 配合 @NotBlank、@Size，JSON 映射由 Jackson 处理。即使页面已校验，服务端也应校验入参。'],
      ['测试依赖', 'Vitest 用于函数和组件测试，可配合 @vue/test-utils 的 mount；Playwright 验证从点击到页面更新的完整流程。', 'spring-boot-starter-test 提供 JUnit Jupiter 等支持。纯业务逻辑用 JUnit，验证 MVC 的请求和状态码用 MockMvc。'],
    ],
    pair: '依赖与构建',
    links: [
      ['npm ci', 'https://docs.npmjs.com/cli/v11/commands/npm-ci/'],
      ['Spring Boot 依赖管理', 'https://docs.spring.io/spring-boot/3.5/reference/using/build-systems.html'],
    ],
  },
  {
    id: 'utilities', title: '自定义 Util',
    rows: [
      ['定义位置', '把清理标题的纯函数放在 src/utils/titles.js，共用时用命名导出 export function cleanTitle。专用于任务模块时可以和功能代码放在一起。', '把通用标题操作放在 learn.bridge.util.Titles。示例用 final 类、私有构造器和 public static 方法。'],
      ['怎么引用', 'TaskDemo.vue 通过 import { cleanTitle } from "./utils/titles.js" 引用，然后调用 cleanTitle(title.value)。TypeScript 示例在 TypedTaskTitle.vue 中用同样的命名导入。', 'TaskService.java 用 import learn.bridge.util.Titles，再调用 Titles.cleanTitle(title)。Java 也可以 static import 单个方法。'],
      ['什么时候抽出来', '输入输出只取决于参数时写普通工具函数；需要 ref、computed 或生命周期时考虑 useXxx composable；需要发请求时放 API 模块。', '纯转换可用静态方法；涉及 Repository、事务、配置或外部服务时放到由构造器注入依赖的组件里。'],
      ['边界和测试', 'trim() 的输入应是字符串。测试空字符串、普通空格和原值，明确清理与表单校验的顺序。', 'strip() 与 trim() 的空白字符定义存在差异。约定跨端行为时应列出要处理的字符和测试输入。'],
    ],
    pair: '工具函数定义',
    morePairs: ['工具函数调用', 'TS 工具函数'],
  },
  {
    id: 'vue-typescript', title: 'Vue 3 + TypeScript',
    rows: [
      ['在什么文件写', '普通类型与纯函数写在 .ts。Vue 组件用 <script setup lang="ts">，类型模块可用 import type 引入。示例放在 frontend/examples/typed-task/。', 'Java 类型声明在 .java 源文件。请求 DTO、领域 record、响应模型可以按用途拆分。'],
      ['输入和输出', 'defineProps<{ initialTitle: string }>() 描述组件输入，defineEmits<{ save: [title: string] }>() 描述事件输出。ref 保存草稿，computed 生成清理后的标题。', 'Controller 通过 @RequestBody 绑定 DTO，通过 @Valid 在运行时校验，通过返回值描述 HTTP 响应。组件的 props / emit 与 HTTP 是不同边界。'],
      ['转译和检查', 'Vite 把 TS 转为 JS。用 vue-tsc --noEmit 单独检查 .vue 模板与 .ts，并在 tsconfig 打开 strict。类型断言无法校验网络数据。', 'Maven 调用 javac 产生 JVM 字节码并检查静态类型。业务校验仍由 Bean Validation 或业务规则执行。'],
    ],
    pair: '类型化的输入与输出',
    morePairs: ['TS 工具函数'],
    links: [
      ['Vue 的 TypeScript 指南', 'https://vuejs.org/guide/typescript/overview.html'],
      ['TypeScript 基础类型', 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'],
    ],
  },
  {
    id: 'bundlers', title: 'Vite 与 webpack',
    labels: { vue: 'Vite（本工程）', spring: 'webpack' },
    rows: [
      ['开发服务器', '从 index.html 进入。开发阶段按需处理 ESM 模块和依赖，配合 Vue 插件完成 HMR。', '典型配置指定 entry，基于模块图编译，webpack-dev-server 提供开发服务和热更新。'],
      ['配置入口与 Vue 支持', 'vite.config.js 的 plugins 注册 @vitejs/plugin-vue。server.proxy 配置本地 API 转发。', 'webpack.config.js 用 module.rules 配置 loader、用 plugins 扩展构建。Vue 单文件组件通常交给 vue-loader。Vue CLI 项目往往先看 vue.config.js。'],
      ['生产构建', 'vite build 生成静态文件。本站用 base 表达部署子路径，outDir 控制输出位置。', 'webpack 依据 entry 和模块依赖生成 bundle；output.path 设置输出目录，output.publicPath 影响资源 URL。'],
      ['迁移时检查', '对照入口 HTML、代理、别名、环境变量、静态资源路径和部署子路径。浏览器侧公开变量通常从 import.meta.env.VITE_* 取值。', '检查 webpack DefinePlugin 注入的变量、loader 行为和资源上下文。Vue CLI 的 VUE_APP_* 约定属于 CLI。需要逐项核实插件是否有替代方案。'],
    ],
    note: 'npm 管依赖和脚本，Vite 或 webpack 构建浏览器资源。Maven 在 Java 一侧负责依赖解析与构建生命周期，Spring Boot 插件生成可启动 JAR。',
    pair: '开发代理',
    links: [
      ['Vite 工作方式', 'https://vite.dev/guide/why.html'],
      ['webpack 核心概念', 'https://webpack.js.org/concepts/'],
    ],
  },
  {
    id: 'vue-versions', title: 'Vue 2 简注',
    labels: { vue: 'Vue 3（主线）', spring: 'Vue 2.6 / 2.7（维护旧项目）' },
    rows: [
      ['入口与组件写法', 'createApp(App).mount("#app")。支持 Options API，也可用 Composition API 和 <script setup>。', '2.6 通常使用 new Vue(...).$mount("#app") 与 Options API，可通过 @vue/composition-api 使用 Composition API。2.7 回移了 Composition API 和 <script setup>，仍用 Vue 2 的应用入口。'],
      ['响应式与组件契约', 'reactive 以 Proxy 为基础。组件默认 v-model 使用 modelValue / update:modelValue。', '2.6 与 2.7 仍基于 Vue 2 的响应式机制，新增属性和数组索引更新有旧限制。组件默认 v-model 是 value / input。'],
    ],
    note: 'Vue 2 社区维护已于 2023 年底结束。阅读旧工程先确认实际版本、编译插件以及 Router 或状态库的兼容版本。Vue 2.7 使用 Vite 时对应 @vitejs/plugin-vue2。',
    pair: '应用启动',
    links: [
      ['Vue 2.7 发布说明', 'https://blog.vuejs.org/posts/vue-2-7-naruto'],
      ['Vue 3 迁移指南', 'https://v3-migration.vuejs.org/'],
      ['Vue 2 停止维护说明', 'https://v2.vuejs.org/eol/'],
    ],
  },
]

export const featureTrees = {
  vue: `frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.js
    ├── App.vue
    ├── components/
    └── features/tasks/
        ├── TaskList.vue
        ├── useTasks.js
        ├── taskApi.js
        └── TaskList.spec.js`,
  spring: `backend/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/learn/bridge/
    │   │   ├── BridgeApplication.java
    │   │   └── task/
    │   │       ├── TaskController.java
    │   │       ├── TaskService.java
    │   │       └── TaskRepository.java
    │   └── resources/application.properties
    └── test/java/learn/bridge/task/
        └── TaskServiceTest.java`,
}
