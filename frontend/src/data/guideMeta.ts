export const legacyComparisons = [
  {
    item: 'Vue 组件写法',
    modern: 'Vue 3 <script setup lang="ts"> + Composition API（ref / computed / Pinia）',
    legacy: 'Vue 2 Options API（data / methods / computed + Vuex）',
    advice: 'Composition API 按逻辑聚合代码，不再受限于 this 上下文，TS 类型推断更自然。',
  },
  {
    item: '构建工具',
    modern: 'Vite（开发期原生 ESM 按需编译，生产期 Rollup 打包）',
    legacy: 'Webpack（devServer 全量构建 bundle，loader / plugin 链）',
    advice: '两者都通过 proxy 转发 /api 解决开发期跨域；Vite 启动与热更新速度通常快一个量级。',
  },
]

export const cliCommands = [
  {
    scene: '安装与依赖树',
    vueCmd: 'npm ci && npm ls --depth=0',
    springCmd: 'mvn -f backend/pom.xml dependency:tree',
  },
  {
    scene: '本地开发启动',
    vueCmd: 'npm --prefix frontend run dev',
    springCmd: 'mvn -f backend/pom.xml spring-boot:run',
  },
  {
    scene: '类型与自动化测试',
    vueCmd: 'npm run typecheck && npm run test',
    springCmd: 'mvn -f backend/pom.xml test',
  },
  {
    scene: '生产构建产物',
    vueCmd: 'npm run build  # → dist/',
    springCmd: 'mvn -f backend/pom.xml package  # → target/*.jar',
  },
  {
    scene: '接口联调复现',
    vueCmd: 'Chrome DevTools → Network → Copy as cURL',
    springCmd: 'curl -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d \'{"title":"测试"}\'',
  },
]

export const moduleChecklist = [
  { step: '1. 数据建模', backend: '定义 @Entity（含 @Version）与 enum', frontend: '在 src/types/ 定义对应的 TS interface 与联合类型' },
  { step: '2. 契约与校验', backend: '编写 record DTO + @NotBlank / @Size', frontend: '同步 CreateRequest / UpdateRequest 类型与表单约束' },
  { step: '3. 数据访问与请求', backend: '声明继承 JpaRepository 的查询接口', frontend: '在 src/api/ 封装 HTTP 方法并接入 AbortSignal.timeout' },
  { step: '4. 业务与状态层', backend: '在 @Service 编写 @Transactional 逻辑并转 DTO', frontend: '在 Pinia Store 维护 tasks、pending、error 与 computed' },
  { step: '5. 路由与视图', backend: '在 @RestController 暴露 REST 路径与 @Valid', frontend: '在 router/index.ts 注册页面并在 View 中绑定表单与列表' },
  { step: '6. 验证与部署', backend: '编写 MockMvc 测试并构建 Fat JAR / Dockerfile', frontend: '运行 vue-tsc + Vitest，打包 dist/ 并配 Nginx 代理' },
]

export const debugPlaybook = [
  {
    code: 'CORS 跨域拦截',
    cause: '前端直接请求 http://localhost:8080 而未走 Vite 代理',
    fix: '前端请求路径保持相对路径 /api/...，并在 vite.config.ts 配置 server.proxy。',
  },
  {
    code: '400 VALIDATION_ERROR',
    cause: '字段为空白或超长，触发了 DTO 上的 @NotBlank / @Size',
    fix: '核对请求 JSON 与 fieldErrors；前端加表单校验，后端保留 @Valid 兜底。',
  },
  {
    code: '400 INVALID_JSON',
    cause: '枚举值拼写错误（如 URGENT）或类型不匹配（字符串传给布尔）',
    fix: '检查前端 TS 联合类型是否与后端 Java enum（LOW/MEDIUM/HIGH）一致。',
  },
  {
    code: '404 NOT_FOUND',
    cause: 'URL 路径写错、后端未加 /api 前缀，或目标 ID 已被删除',
    fix: '先看 Network 请求 URL 是否命中 @RequestMapping，再确认数据库是否存在该记录。',
  },
  {
    code: '409 CONFLICT',
    cause: '两个请求并发修改同一条数据，触发 JPA @Version 乐观锁',
    fix: '引导用户重新拉取最新列表与 version 后重试。',
  },
  {
    code: '500 服务器异常',
    cause: '空指针（NPE）或在事务外读取 JPA 懒加载关联',
    fix: '查看后端控制台堆栈；确保 Service 方法标注 @Transactional 且返回 DTO 而非 Entity。',
  },
]
