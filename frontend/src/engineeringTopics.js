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
