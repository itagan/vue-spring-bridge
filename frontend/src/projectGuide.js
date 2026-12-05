const sources = import.meta.glob([
  '../index.html',
  '../package.json',
  '../vite.config.js',
  './*.vue',
  './*.js',
  './style.css',
  '!./projectGuide.js',
  '../../backend/pom.xml',
  '../../backend/src/main/java/learn/bridge/*.java',
], { eager: true, query: '?raw', import: 'default' })

const vue = (path, detail) => ({ path, detail, source: sources[path.replace(/^frontend\//, '../').replace('../src/', './')] })
const spring = (name, detail) => {
  const path = name.endsWith('.java') ? 'backend/src/main/java/learn/bridge/' + name : 'backend/' + name
  return { path, detail, source: sources['../../' + path] }
}

export const projects = {
  vue: {
    title: 'Vue / Vite',
    dev: 'cd frontend && npm ci && npm run dev',
    build: 'npm --prefix frontend run build',
    output: 'frontend/dist/ · 静态 HTML、CSS 和 JavaScript',
    groups: [
      { dir: 'frontend/', files: [
        vue('frontend/package.json', '声明 npm 依赖和 dev / build / preview 脚本。package-lock.json 锁定依赖树。'),
        vue('frontend/vite.config.js', '注册 Vue 插件，为本地开发和预览设置 API 代理。'),
        vue('frontend/index.html', '浏览器入口，提供挂载节点 #app，并加载 main.js。'),
      ] },
      { dir: 'frontend/src/', files: [
        vue('frontend/src/main.js', '创建 Vue 应用并挂载 App，同时引入全局样式。'),
        vue('frontend/src/App.vue', '组织语法、工程和业务栏目，维护学习方向和栏目状态。'),
        vue('frontend/src/TaskDemo.vue', '处理表单、请求状态、错误提示和结果渲染。'),
        vue('frontend/src/api.js', '封装 GET / POST 请求，提取 HTTP 状态与 JSON。'),
        vue('frontend/src/demo-api.js', '为 GitHub Pages 提供浏览器内的任务模拟。'),
        vue('frontend/src/ProjectGuide.vue', '显示工程目录、源码与按职责配对的文件。'),
        vue('frontend/src/scenarios.js', '定义业务步骤、实际源码定位和练习。'),
        vue('frontend/src/lessons.js', '定义语法对照的内容与主题分组。'),
        vue('frontend/src/style.css', '定义代码阅读区、控件、布局和响应式规则。'),
      ] },
    ],
  },
  spring: {
    title: 'Java / Spring Boot',
    dev: 'mvn -f backend/pom.xml spring-boot:run',
    build: 'mvn -f backend/pom.xml package',
    output: 'backend/target/task-api-0.1.0.jar · 可执行 JAR',
    groups: [
      { dir: 'backend/', files: [
        spring('pom.xml', '声明 Maven 依赖、Java 版本和 Spring Boot 打包插件。'),
      ] },
      { dir: 'backend/src/main/java/learn/bridge/', files: [
        spring('BridgeApplication.java', 'JVM 入口，启动 Spring 应用上下文和嵌入式 HTTP 服务。'),
        spring('TaskController.java', '对外定义 HTTP 路由、请求 DTO、校验和状态码。'),
        spring('TaskService.java', '清理标题并协调任务读取和保存。'),
        spring('TaskRepository.java', '保存在内存中的任务，提供快照并生成 ID。'),
        spring('Task.java', '用 record 描述任务的 ID、标题和完成状态。'),
      ] },
    ],
  },
}

export const filePairs = [
  { title: '依赖与构建', vue: 'package.json', spring: 'pom.xml', detail: 'npm 从 package.json 读取依赖和脚本，Maven 从 pom.xml 读取依赖与插件，并运行标准生命周期。' },
  { title: '应用启动', vue: 'main.js', spring: 'BridgeApplication.java', detail: '浏览器执行 main.js 后把组件挂到页面；JVM 执行 main 方法后启动 Spring 容器和 HTTP 服务。' },
  { title: 'HTTP 契约', vue: 'api.js', spring: 'TaskController.java', detail: '沿 /api/tasks 阅读。Vue 决定发送的 method 和 JSON，Controller 决定接收的参数、校验和状态码。' },
  { title: '表单与校验', vue: 'TaskDemo.vue', spring: 'TaskController.java', detail: '前端先处理空输入并显示错误；后端独立验证请求，直接调用 API 也会触发校验。' },
  { title: '数据转换与展示', vue: 'TaskDemo.vue', spring: 'Task.java', detail: 'Spring 将 Task record 序列化成 JSON，Vue 从响应读取 id、title 和 done，用于列表渲染。' },
  { title: '任务存储演示', vue: 'demo-api.js', spring: 'TaskRepository.java', detail: '线上演示的数据保存在浏览器内存，真实接口的数据保存在 JVM 内存。两者分别随页面刷新和服务重启重置。' },
]

export function findProjectFile(side, filename) {
  return projects[side].groups.flatMap(group => group.files)
    .find(file => file.path.split('/').at(-1) === filename)
}
