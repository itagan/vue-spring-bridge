import type { EngTopic, EngTreeNode } from '@/types/learning'

export const vueTreeNodes: EngTreeNode[] = [
  { name: 'frontend/', depth: 0, kind: 'dir', note: '前端工程根目录' },
  {
    name: 'package.json',
    depth: 1,
    kind: 'file',
    note: '项目元数据、scripts 命令与运行时/开发依赖清单',
    match: ['manifest'],
  },
  {
    name: 'package-lock.json',
    depth: 1,
    kind: 'file',
    note: '精确锁定整棵依赖树版本与哈希，保证团队安装一致',
    match: ['lock'],
  },
  {
    name: 'vite.config.ts',
    depth: 1,
    kind: 'file',
    note: 'Vite 构建插件、路径别名 @ 与本地 /api 反向代理配置',
    match: ['config'],
  },
  {
    name: 'tsconfig.json',
    depth: 1,
    kind: 'file',
    note: 'TypeScript 严格模式、target 编译目标与模块解析规则',
    match: ['compiler'],
  },
  {
    name: '.env / .env.production',
    depth: 1,
    kind: 'file',
    note: '环境变量配置（仅 VITE_ 前缀变量会注入客户端代码）',
    match: ['env'],
  },
  {
    name: 'index.html',
    depth: 1,
    kind: 'file',
    note: 'Vite 浏览器挂载入口 HTML（内含 <div id="app">）',
    match: ['entry'],
  },
  { name: 'src/', depth: 1, kind: 'dir', note: '业务源码根目录', match: ['src-root'] },
  {
    name: 'main.ts',
    depth: 2,
    kind: 'file',
    note: '应用启动入口：createApp(App) 挂载 Pinia 与 Router',
    match: ['entry'],
  },
  {
    name: 'router/index.ts',
    depth: 2,
    kind: 'file',
    note: '前端 URL 路由表与按需懒加载视图映射',
    match: ['routing'],
  },
  {
    name: 'views/ & components/',
    depth: 2,
    kind: 'dir',
    note: '页面级视图与可复用 UI 单文件组件 (.vue)',
    match: ['presentation'],
  },
  {
    name: 'stores/useTaskStore.ts',
    depth: 2,
    kind: 'file',
    note: 'Pinia 全局单例状态仓库（维护响应式数据与业务 Action）',
    match: ['service-state'],
  },
  {
    name: 'api/client.ts',
    depth: 2,
    kind: 'file',
    note: 'HTTP 请求封装层：统一 fetch、超时控制、解包响应与错误处理',
    match: ['data-io', 'global-handler'],
  },
  {
    name: 'types/task.ts',
    depth: 2,
    kind: 'file',
    note: '跨端 JSON 数据契约的 TypeScript Interface 与联合类型',
    match: ['contract'],
  },
  {
    name: '__tests__/app.spec.ts',
    depth: 2,
    kind: 'file',
    note: 'Vitest + @vue/test-utils 单元与组件交互测试',
    match: ['tests'],
  },
  {
    name: 'node_modules/',
    depth: 1,
    kind: 'external',
    note: '项目本地第三方依赖目录（体积大，不提交 Git）',
    match: ['deps-cache'],
  },
  {
    name: 'dist/',
    depth: 1,
    kind: 'external',
    note: 'npm run build 产出的静态 HTML/JS/CSS 生产包（由 Nginx 托管）',
    match: ['artifact'],
  },
]

export const springTreeNodes: EngTreeNode[] = [
  { name: 'backend/', depth: 0, kind: 'dir', note: '后端 Maven 工程根目录' },
  {
    name: 'pom.xml',
    depth: 1,
    kind: 'file',
    note: 'Maven 核心工程清单：继承 Starter Parent BOM、声明依赖与打包插件',
    match: ['manifest', 'lock', 'compiler'],
  },
  {
    name: 'Dockerfile',
    depth: 1,
    kind: 'file',
    note: '多阶段容器构建：Maven 编译打包 → 轻量 JRE 17 镜像运行',
    match: ['artifact'],
  },
  { name: 'src/main/java/learn/bridge/', depth: 1, kind: 'dir', note: 'Java 生产源码根包路径', match: ['src-root'] },
  {
    name: 'BridgeApplication.java',
    depth: 2,
    kind: 'file',
    note: '@SpringBootApplication 启动入口：扫描组件、启动内嵌 Tomcat',
    match: ['entry'],
  },
  {
    name: 'task/TaskController.java',
    depth: 2,
    kind: 'file',
    note: '@RestController 路由入口：映射 HTTP 方法/路径并执行 @Valid 校验',
    match: ['routing', 'presentation'],
  },
  {
    name: 'task/TaskService.java',
    depth: 2,
    kind: 'file',
    note: '@Service 业务核心单例：编排业务规则、@Transactional 事务与 DTO 转换',
    match: ['service-state'],
  },
  {
    name: 'task/TaskRepository.java',
    depth: 2,
    kind: 'file',
    note: 'Spring Data JPA 数据访问接口：自动生成代理实现与 SQL 查询',
    match: ['data-io'],
  },
  {
    name: 'task/TaskEntity.java & TaskDto.java',
    depth: 2,
    kind: 'file',
    note: '@Entity 数据库表映射实体 + record DTO 接口契约与校验注解',
    match: ['contract'],
  },
  {
    name: 'common/GlobalExceptionHandler.java',
    depth: 2,
    kind: 'file',
    note: '@RestControllerAdvice 全局异常拦截器 + RequestTraceFilter 请求追踪',
    match: ['global-handler'],
  },
  {
    name: 'src/main/resources/application.properties',
    depth: 1,
    kind: 'file',
    note: '端口、数据源、JPA 策略与多环境 Profile 配置（application-prod.yml）',
    match: ['config', 'env'],
  },
  {
    name: 'src/test/java/.../TaskControllerTest.java',
    depth: 1,
    kind: 'file',
    note: '@SpringBootTest + MockMvc 全链路集成测试（约定独立于 src/main）',
    match: ['tests'],
  },
  {
    name: '~/.m2/repository/',
    depth: 1,
    kind: 'external',
    note: '本机全局共享的 Maven JAR 缓存仓库（多项目复用，不在项目目录内）',
    match: ['deps-cache'],
  },
  {
    name: 'target/task-api-0.4.0.jar',
    depth: 1,
    kind: 'external',
    note: 'mvn package 生成的可独立运行 Fat JAR（内含业务字节码 + Tomcat + 依赖）',
    match: ['artifact'],
  },
]

export const engineeringTopics: EngTopic[] = [
  {
    id: 'eng-structure',
    icon: '📁',
    title: '1. 目录约定与职责映射',
    subtitle: '前端按功能层组织文件 vs Maven 标准目录约定（Convention over Configuration）',
    summary:
      'Vue 工程目录相对自由，主流采用 src/{views,components,stores,api,types}；而 Maven 强制约定 src/main/java（源码）、src/main/resources（配置）与 src/test/java（测试），且 Java 文件的磁盘路径必须与顶部 package 声明完全一致。',
    rows: [
      {
        dimension: '源码与配置目录',
        vueSide: '源码都在 src/ 下，构建配置（vite.config.ts、tsconfig.json）平铺在根目录。',
        springSide: '严格区分 src/main/java（Java 类）与 src/main/resources（配置文件、SQL、模板）。',
        takeaway: '后端看到 resources/ 就知道这里的文件打包后会进入 Classpath 根目录。',
      },
      {
        dimension: '文件与导出规则',
        vueSide: '一个 .ts 文件可自由 export 多个函数/类型/常量，文件名不必与导出名一致。',
        springSide: '每个 .java 文件最多一个 public 类，且文件名必须与该 public 类名一字不差（大小写敏感）。',
        takeaway: '在 Java 中重命名 public 类必须同步重命名文件（IDE 会自动联动）。',
      },
      {
        dimension: '分层职责对位',
        vueSide: 'Router 管 URL → View/Component 管渲染 → Pinia Store 管状态 → api/client 管网络 I/O。',
        springSide: 'Controller 管路由入参 → Service 管业务事务 → Repository 管数据库 I/O → Entity/DTO 管模型。',
        takeaway: '前后端都是清晰的“入参路由层 → 业务状态层 → 数据 I/O 层”三段式架构。',
      },
    ],
    relatedPairId: 'pair-entry',
    pitfalls: [
      '前端转后端：切勿随手把 .java 文件移到别的文件夹而不改顶部的 package learn.bridge.xxx;，否则直接编译报错。',
      '后端转前端：路径别名 @/（指向 src/）需要在 vite.config.ts（给打包器看）和 tsconfig.json（给类型检查器看）两处同时配置。',
    ],
  },
  {
    id: 'eng-deps',
    icon: '📦',
    title: '2. 依赖管理与版本锁定',
    subtitle: 'npm package.json + lockfile vs Maven pom.xml + Starter BOM',
    summary:
      '前端每个项目都有独立的 node_modules 目录，用 package-lock.json 锁死整棵树；Java Maven 所有项目共享本机 ~/.m2/repository 缓存，并通过 Spring Boot Parent BOM（物料清单）统一管理数百个兼容库的版本号。',
    rows: [
      {
        dimension: '版本管理哲学',
        vueSide: 'package.json 写语义化版本范围（^3.5.13），由 package-lock.json 锁定精确版本与哈希。',
        springSide: '继承 spring-boot-starter-parent（BOM），引入官方 Starter 时无需写 <version>，自动匹配经过兼容性测试的版本。',
        takeaway: 'Spring Starter 就像“官方严选全家桶”，省去了前端常见的插件版本冲突烦恼。',
      },
      {
        dimension: '依赖作用域（Scope）',
        vueSide: 'dependencies（生产运行时代码）与 devDependencies（仅构建、TS 检查、Vitest 测试使用）。',
        springSide: 'compile（默认编译运行都打入包）、runtime（如 H2/MySQL 驱动，编译不直接引用）、test（仅测试生效，不进生产 JAR）。',
        takeaway: '前端实际打包体积取决于 import 树摇（Tree-shaking）；后端 compile/runtime 依赖会整包打进 Fat JAR。',
      },
      {
        dimension: '依赖存放位置',
        vueSide: '每个项目根目录下的 node_modules/（动辄数百 MB，换项目需重新安装或靠 pnpm 硬链接）。',
        springSide: '全局用户目录下的 ~/.m2/repository/，同一版本的 JAR 下载一次全机所有项目共用。',
        takeaway: '看到 Java 项目根目录没有类似 node_modules 的文件夹完全正常，去 External Libraries 即可看到依赖。',
      },
    ],
    vueCode: {
      title: 'frontend/package.json（节选）',
      lang: 'json',
      code: `{
  "dependencies": {
    "pinia": "^3.0.1",
    "vue": "^3.5.13",
    "vue-router": "^4.5.0"
  },
  "devDependencies": {
    "typescript": "^5.8.2",
    "vite": "^7.0.0",
    "vitest": "^3.0.8"
  }
}`,
    },
    springCode: {
      title: 'backend/pom.xml（节选）',
      lang: 'xml',
      code: `<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>3.5.8</version>
</parent>
<dependencies>
  <!-- 继承 parent 后无需手写版本号，一行拉齐 Web + Jackson + Tomcat -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
</dependencies>`,
    },
    relatedPairId: 'pair-build',
    pitfalls: [
      'CI 构建前端请优先用 npm ci 而非 npm install，前者严格按 package-lock.json 安装且不会意外改写锁文件。',
      'Maven 引入非 Spring 官方管理的第三方库（如某些 SDK）时，必须在 <dependency> 中显式声明 <version>。',
    ],
  },
  {
    id: 'eng-lifecycle',
    icon: '⚡',
    title: '3. 构建生命周期与 CLI 命令',
    subtitle: 'npm scripts 自定义流水线 vs Maven 标准生命周期阶段（Lifecycle Phases）',
    summary:
      'npm scripts 本质是开发者自己在 package.json 里定义的 Shell 别名；Maven 则内置了严格的线性生命周期：validate → compile → test → package → verify → install → deploy，执行后一阶段会自动按序跑完前面所有阶段！',
    rows: [
      {
        dimension: '本地启动开发服',
        vueSide: 'npm run dev（Vite 秒级启动原生 ESM 按需编译 + HMR 模块热替换，保持页面状态不刷新）。',
        springSide: 'mvn spring-boot:run（编译字节码并启动内嵌 Tomcat 监听 8080；默认改代码需重启，配 devtools 可自动热重启）。',
        takeaway: '前端 HMR 毫秒级局部更新组件；后端重启需重新初始化 Spring 容器与数据库连接池（约 1~3 秒）。',
      },
      {
        dimension: '类型检查与编译',
        vueSide: 'Vite 开发期只擦除 TS 类型不报错！必须运行 vue-tsc --noEmit 才做全量类型检查。',
        springSide: 'mvn compile 调用 javac，任何类型不匹配、缺少分号或未捕获受检异常都会直接阻断编译。',
        takeaway: '后端“能跑起来就一定过了类型检查”；前端“页面能打开不代表 TS 没报错”，所以 build 脚本必须串联 vue-tsc。',
      },
      {
        dimension: '打包命令差异',
        vueSide: 'npm run build 默认不会跑单元测试（需在 CI 中显式先跑 npm test）。',
        springSide: 'mvn package 会自动先执行 compile 和 test！任一测试失败都会中止打包（紧急跳过加 -DskipTests）。',
        takeaway: 'Maven 生命周期天然把测试卡在打包之前，工程强约束性更高。',
      },
    ],
    vueCode: {
      title: '前端日常工程命令',
      lang: 'bash',
      code: `npm ci                    # 严格按锁文件安装依赖
npm run dev               # 启动 Vite 开发服务器 (5173)
npm run typecheck         # vue-tsc 全量静态类型检查
npm run test              # Vitest 运行组件与单测
npm run build             # 类型检查 + Rollup 生产打包 -> dist/`,
    },
    springCode: {
      title: '后端日常 Maven 命令',
      lang: 'bash',
      code: `mvn dependency:tree       # 查看完整依赖树与冲突排查
mvn spring-boot:run       # 本地启动 Spring Boot (8080)
mvn test                  # 编译并运行 JUnit 5 / MockMvc 测试
mvn clean package         # 清理 -> 编译 -> 测试 -> 打可执行 Fat JAR
java -jar target/*.jar    # 生产方式直接运行独立 JAR`,
    },
    pitfalls: [
      '前端同学初用 Vite 最容易踩的坑：以为 npm run dev 没报错就是 TS 类型全对——其实 esbuild 只剥离类型注解，提交前务必跑 npm run typecheck。',
    ],
  },
  {
    id: 'eng-config',
    icon: '🔧',
    title: '4. 环境配置、代理与安全边界',
    subtitle: 'Vite .env（构建期静态替换）vs Spring Profile（运行期外部化注入）',
    summary:
      '前端代码最终下载到用户浏览器公开执行，环境变量在打包时被静态替换进 JS 字符串；后端运行在受控服务器，同一份 JAR 包在启动时通过环境变量或 --spring.profiles.active=prod 动态切换数据库与密钥。',
    rows: [
      {
        dimension: '多环境切换时机',
        vueSide: '构建期决定：vite build --mode staging 读取 .env.staging，把 import.meta.env.VITE_* 硬编码进产物。',
        springSide: '运行期决定：一次构建到处运行，启动时通过 SPRING_PROFILES_ACTIVE=prod 叠加 application-prod.yml。',
        takeaway: '前端换环境通常要重新 build（或做运行时 config.js 注入）；后端同一个镜像靠 K8s 环境变量切环境。',
      },
      {
        dimension: '密钥安全性（红线！）',
        vueSide: '绝对不能在 .env 的 VITE_* 变量里放数据库密码或第三方私钥！任何人打开浏览器源码都能搜到。',
        springSide: 'application.properties 支持 ${DB_PASSWORD} 从宿主机环境变量或密钥管理中心读取，绝不对客户端暴露。',
        takeaway: 'Vite 强制要求客户端可读变量以 VITE_ 开头，正是为了防止误把服务器环境变量打包进前端。',
      },
      {
        dimension: '跨域联调（Proxy vs CORS）',
        vueSide: '开发期在 vite.config.ts 配置 server.proxy 把 /api 转发到 127.0.0.1:8080，浏览器视为同源零跨域。',
        springSide: '若前后端独立域名部署且不走同域网关，需在后端配置 @CrossOrigin 或 CorsFilter 白名单。',
        takeaway: '最佳实践：开发期用 Vite proxy，生产期用 Nginx location /api/ 反向代理，全程保持同源最省心。',
      },
    ],
    vueCode: {
      title: 'vite.config.ts 与客户端读取',
      lang: 'typescript',
      code: `// vite.config.ts：本地开发把 /api 代理给 Spring Boot
server: {
  proxy: { '/api': 'http://127.0.0.1:8080' }
}

// 业务代码中读取环境变量（构建时静态内联）：
const isPages = import.meta.env.MODE === 'pages'
const apiBase = import.meta.env.VITE_API_BASE ?? '/api'`,
    },
    springCode: {
      title: 'application.properties 与配置注入',
      lang: 'properties',
      code: `server.port=8080
# 优先读取环境变量 DB_URL，未设置时回退到内存 H2
spring.datasource.url=\${DB_URL:jdbc:h2:mem:bridge;DB_CLOSE_DELAY=-1}
spring.jpa.open-in-view=false

# Java 类中可用 @Value("\${app.max-size:50}") 或 @ConfigurationProperties 类型安全绑定`,
    },
    pitfalls: [
      '前端请求路径请写相对路径 fetch("/api/tasks")，不要硬编码 http://localhost:8080/api/tasks，否则 Vite 代理与生产 Nginx 反代都会失效并触发 CORS 报错！',
    ],
  },
  {
    id: 'eng-bootstrap',
    icon: '🚀',
    title: '5. 应用启动、插件注册与依赖注入',
    subtitle: '显式 app.use() 插件链 vs @SpringBootApplication 扫描与自动装配',
    summary:
      'Vue 3 推崇“显式组装”：从 main.ts 一眼能看清注册了 Pinia 和 Router，组件中显式 import useTaskStore()；Spring Boot 推崇“约定与自动装配”：启动时自动扫描包下注解类注册为单例 Bean，并根据 Classpath 里的 JAR 自动配好数据源、事务与 Web 容器。',
    rows: [
      {
        dimension: '启动入口',
        vueSide: 'index.html 加载 <script type="module" src="/src/main.ts">，执行 createApp(App).mount("#app")。',
        springSide: 'BridgeApplication.main() 调用 SpringApplication.run(...)，创建 ApplicationContext 容器并启动 Tomcat。',
        takeaway: '看懂一个新工程，永远先看 main.ts（前端）和 *Application.java + application.properties（后端）。',
      },
      {
        dimension: '共享状态与单例注入',
        vueSide: '调用 useTaskStore() 获取 Pinia 全局单例（或在组件树用 provide / inject 跨层传递依赖）。',
        springSide: '给类标上 @RestController / @Service / @Component，在构造器参数声明依赖，Spring 自动注入单例 Bean。',
        takeaway: 'Spring 构造器注入 = 编译期不可变 final 依赖 + 单元测试可直接 new TaskService(mockRepo) 传入替身。',
      },
      {
        dimension: '全局横切逻辑（AOP/拦截）',
        vueSide: 'router.beforeEach 路由守卫 + api/client.ts 请求/响应包装函数 + app.config.errorHandler。',
        springSide: 'Servlet Filter（如 RequestTraceFilter）+ @RestControllerAdvice 全局异常转换 + @Transactional 事务代理。',
        takeaway: '两端的鉴权、耗时日志、统一错误格式都不应该散落在每个页面或每个 Controller 方法里。',
      },
    ],
    vueCode: {
      title: 'frontend/src/main.ts（显式组装）',
      lang: 'typescript',
      code: `import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'

const app = createApp(App)
app.use(createPinia()) // 注册状态管理插件
app.use(router)        // 注册前端路由插件
app.mount('#app')      // 挂载到真实 DOM`,
    },
    springCode: {
      title: 'BridgeApplication.java & 构造器注入',
      lang: 'java',
      code: `@SpringBootApplication // 集成了配置类 + 自动装配 + 当前包及子包组件扫描
public class BridgeApplication {
    public static void main(String[] args) {
        SpringApplication.run(BridgeApplication.class, args);
    }
}

// 注意：业务类必须位于 learn.bridge 包或其子包下才能被自动扫描注册！`,
    },
    relatedPairId: 'pair-entry',
    pitfalls: [
      '前端转后端高频踩坑：如果新建了一个类放在 learn.other 包（不在 BridgeApplication 所在包的子包下），Spring 扫描不到它，注入时会报 NoSuchBeanDefinitionException。',
      '后端转前端高频踩坑：不要在组件 <script setup> 外层模块顶层直接调用 useTaskStore()（此时 Pinia 可能尚未 app.use 挂载），应在 setup 顶层或函数内调用。',
    ],
  },
  {
    id: 'eng-deploy',
    icon: '🚢',
    title: '6. 生产构建产物与容器化部署',
    subtitle: '静态资源包（dist + Nginx + Hash 缓存）vs 独立进程（Fat JAR + 多阶段 Docker）',
    summary:
      '前端生产构建后不再需要 Node.js！产物只是纯静态 HTML/CSS/JS 文件，靠 Nginx 或 CDN 高速分发；后端构建出一个包含编译字节码、所有第三方 JAR 与内嵌 Tomcat 的可执行 Fat JAR，运行在 JRE 容器进程中。',
    rows: [
      {
        dimension: '构建产物形态',
        vueSide: 'dist/ 目录：index.html + 带内容哈希的 assets/index-xxx.js（天然支持浏览器强缓存，发版改哈希即更新）。',
        springSide: 'target/task-api-0.4.0.jar（约几十 MB 的单一可执行 Fat JAR，内嵌 Tomcat 与全部运行依赖）。',
        takeaway: '前端生产环境不需要安装 Node.js 或 Vite（纯静态托管）；后端生产环境只需 JRE 17 无需完整 JDK 与 Maven。',
      },
      {
        dimension: '前端 History 路由刷新 404',
        vueSide: '单页应用路由由前端 JS 接管；若用 History 模式直接刷新 /learn，Nginx 找静态文件会报 404，必须配 try_files 回退 /index.html。',
        springSide: '后端每个 /api/... 请求都由 Tomcat 实时匹配 Controller 方法处理。',
        takeaway: 'Nginx 配置里 try_files $uri $uri/ /index.html; 与 location /api/ { proxy_pass ... } 是全栈部署黄金搭档。',
      },
      {
        dimension: '零停机与健康检查',
        vueSide: '先上传带新 Hash 的 assets 静态文件，最后原子覆盖 index.html，避免旧页面加载不到分片 chunk。',
        springSide: '接入 Actuator /health 探针，开启 server.shutdown=graceful 优雅停机，等待存量事务处理完再退出进程。',
        takeaway: '前端关注静态资源缓存一致性，后端关注长连接、数据库连接池与进行中请求的平滑排空。',
      },
    ],
    relatedPairId: 'pair-deploy',
    pitfalls: [
      'Docker 构建后端镜像务必使用多阶段构建（先 maven:3.9-eclipse-temurin-17 编译，再 COPY 到 eclipse-temurin:17-jre-alpine），并且先单独 COPY pom.xml 下载依赖利用 Docker 层缓存！',
    ],
  },
  {
    id: 'eng-quality',
    icon: '🧪',
    title: '7. 代码质量、静态检查与测试金字塔',
    subtitle: 'ESLint + Prettier + vue-tsc + Vitest vs javac + Bean Validation + JUnit 5 + MockMvc',
    summary:
      '前端工具链呈“积木式组合”（格式化、Lint、类型检查、单测各司其职）；Java 编译器本身承担了极强的静态检查，配合 Spring Boot Test 可在毫秒级内存环境中拉起完整 HTTP → Service → H2 事务测试。',
    rows: [
      {
        dimension: '静态防呆能力',
        vueSide: 'TS strict 模式消灭空值（strictNullChecks）与拼写错误；ESLint 检查 Vue 响应式误用与代码坏味道。',
        springSide: 'javac 编译期强检查类型、访问权限、方法签名与受检异常；IDE / SpotBugs / Checkstyle 负责规范与静态分析。',
        takeaway: '开启 tsconfig.json 的 "strict": true 是前端获得接近 Java 重构安全感的最低成本手段。',
      },
      {
        dimension: '单元测试与组件/切片测试',
        vueSide: 'Vitest 极速测试纯函数与 Pinia Store；@vue/test-utils + jsdom 挂载组件验证交互渲染。',
        springSide: 'JUnit 5 + Mockito 测纯业务方法；@WebMvcTest 仅测路由校验层；@DataJpaTest 仅测 SQL 与映射。',
        takeaway: '越靠近纯逻辑测试越快、维护成本越低。',
      },
      {
        dimension: '契约与全链路集成测试',
        vueSide: '演示/Mock 层与真实客户端共享同一套 TypeScript 接口（如 ApiResponse<Task>），防止假数据与真后端脱节。',
        springSide: '@SpringBootTest + MockMvc 在不占用真实端口的情况下走完 Filter → @Valid → @Transactional → H2 → JSON 断言。',
        takeaway: '后端改了 DTO 字段跑一遍 mvn test 就能立刻发现契约破坏。',
      },
    ],
    relatedPairId: 'pair-tests',
  },
  {
    id: 'eng-ecosystem',
    icon: '🗺️',
    title: '8. 全栈技术栈全景对位地图',
    subtitle: '当你听到对岸同事说某个库名时，它在你的世界里对应什么？',
    summary:
      '跨端沟通最大的障碍往往是生态名词陌生。下面这张对位表把 Vue 3 现代前端生态与 Java Spring Boot 主流后端生态按同一工程问题逐一对齐。',
    rows: [
      {
        dimension: '核心框架与运行时',
        vueSide: 'Vue 3.5（组件视图框架）运行在浏览器引擎（开发构建运行在 Node.js LTS）',
        springSide: 'Spring Boot 3.x（应用底座框架）运行在 JVM（Java 17 LTS 主流基线）',
        takeaway: '聚焦当前企业级最稳定的主流黄金组合：Vue 3 Composition API + Spring Boot 3 (Jakarta EE + Java 17)。',
      },
      {
        dimension: '包管理与构建打包',
        vueSide: 'npm / pnpm / yarn + Vite（开发 ESM + 生产 Rollup）',
        springSide: 'Maven（pom.xml）或 Gradle（build.gradle.kts）+ spring-boot-maven-plugin',
        takeaway: 'pnpm 类似 Maven 的全局内容寻址缓存仓库，大幅节省磁盘。',
      },
      {
        dimension: '路由、状态与数据获取',
        vueSide: 'Vue Router 4 + Pinia 3 +原生 fetch / Axios / TanStack Query（服务端状态缓存）',
        springSide: 'Spring MVC（@RestController）+ Spring IoC 单例 Bean + RestClient / Feign（调外部微服务）',
        takeaway: '前端 TanStack Query 专门管理“服务端接口缓存与失效重试”，Pinia 管理客户端交互状态。',
      },
      {
        dimension: '数据校验与序列化',
        vueSide: 'JSON.parse/stringify + Zod / Valibot（运行时 Schema 校验并自动推导 TS 类型）',
        springSide: 'Jackson（JSON ↔ 对象自动双向绑定）+ Hibernate Validator（@Valid / @NotBlank / @Size）',
        takeaway: '前端引入 Zod 后就能获得与后端 Jackson + @Valid 几乎一致的运行时入参保护。',
      },
      {
        dimension: '持久化与缓存',
        vueSide: '内存响应式状态 → localStorage / sessionStorage → IndexedDB（浏览器端大容量存储）',
        springSide: 'JVM 内存 / Caffeine 本地缓存 → Redis 分布式缓存 → Spring Data JPA / MyBatis + PostgreSQL / MySQL',
        takeaway: '浏览器存储是个体用户私有的（清缓存即丢）；后端数据库是全局多用户持久化唯一真相源（Single Source of Truth）。',
      },
      {
        dimension: '认证安全与可观测性',
        vueSide: '路由登录守卫 + HttpOnly Cookie / Bearer Header + Sentry 前端异常监控',
        springSide: 'Spring Security + JWT / Session + Actuator / Micrometer + Prometheus + OpenTelemetry 链路追踪',
        takeaway: '全栈追踪技巧：前端请求与后端响应共用同一个 X-Request-Id，报错时前后端日志一搜即合！',
      },
    ],
  },
  {
    id: 'eng-orm',
    icon: '🗄️',
    title: '9. 数据访问层选型：JPA vs MyBatis-Plus ↔ 前端数据层',
    subtitle: '前端学后端必解疑惑：为什么国外教程都在写 JpaRepository，国内公司却大量用 MyBatis？',
    summary:
      '如果你同时接触 Node.js 全栈与国内 Java 团队，一定会遇到两大 ORM 流派：Spring Data JPA（面向对象实体状态托管，类比 Prisma / TypeORM）与 MyBatis / MyBatis-Plus（面向 SQL 显式控制，类比 Drizzle / Knex）。理解两者的取舍能让你看懂市面上 99% 的 Java 项目。',
    rows: [
      {
        dimension: '核心设计心智',
        vueSide: 'Node 侧 Prisma 侧重 Schema 自动生成查询与关联；Drizzle / Kysely 侧重贴近原生 SQL 的类型安全构造器。',
        springSide: 'JPA（Hibernate）让你操作对象就像操作内存集合（事务提交时自动比对脏数据生成 SQL）；MyBatis 让你完全掌控每一条 SQL 与多表 JOIN。',
        takeaway: '领域模型清晰、标准 CRUD 多的国际化项目爱用 JPA；复杂报表多、DBA 强审 SQL 的国内团队偏爱 MyBatis-Plus。',
      },
      {
        dimension: '单表增删改查体验',
        vueSide: '前端 Pinia + REST API 封装统一处理列表状态、分页参数与乐观更新。',
        springSide: 'JPA 靠接口方法名派生（findByDoneOrderByIdAsc）；MyBatis-Plus 靠 BaseMapper + LambdaQueryWrapper 链式拼条件。',
        takeaway: 'MyBatis-Plus 的TaskEntity::getDone 方法引用杜绝了硬编码字段名字符串拼写错误！',
      },
      {
        dimension: '更新语义差异（高频坑！）',
        vueSide: '前端发 PATCH { done: true } 期望只更新单个字段。',
        springSide: 'JPA 在 @Transactional 内改 entity.setDone(true) 自动脏检查持久化；MyBatis 必须显式调用 baseMapper.updateById(entity) 才会落库！',
        takeaway: '从 JPA 切到 MyBatis 切记“改完对象字段必须调 update 方法”；从 MyBatis 切到 JPA 切记“事务内改受管 Entity 会自动写库”。',
      },
    ],
    vueCode: {
      title: 'TypeScript / Prisma / Drizzle 查询心智对照',
      lang: 'typescript',
      code: `// 类比 JPA：声明式对象筛选（Prisma 风格）
const list = await prisma.task.findMany({
  where: { done: false, title: { contains: kw } },
  orderBy: { id: 'asc' },
})

// 类比 MyBatis-Plus：链式类型安全条件构造（Drizzle 风格）
const rows = await db.select().from(tasks)
  .where(and(eq(tasks.done, false), ilike(tasks.title, \`%\${kw}%\`)))`,
    },
    springCode: {
      title: 'Java：JPA 派生查询 vs MyBatis-Plus Wrapper 对照',
      lang: 'java',
      code: `// 流派 A：Spring Data JPA（本仓库采用，零 SQL 声明式接口）
public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    List<TaskEntity> findByDoneAndTitleContainingIgnoreCase(boolean done, String kw);
}

// 流派 B：MyBatis-Plus（国内企业高频，Lambda 链式条件 + XML 复杂 SQL）
List<TaskEntity> list = taskMapper.selectList(
    Wrappers.<TaskEntity>lambdaQuery()
        .eq(TaskEntity::isDone, false)
        .like(StringUtils.hasText(kw), TaskEntity::getTitle, kw)
);`,
    },
    pitfalls: [
      'MyBatis XML 中务必使用 #{param}（预编译参数占位符 ?，防 SQL 注入），严禁对用户输入用 ${param} 直接拼接字符串！',
      'JPA 中严禁在未开启事务的 Controller 层遍历懒加载一对多集合（会触发 LazyInitializationException 或 N+1 查询风暴）。',
    ],
  },
  {
    id: 'eng-annotations',
    icon: '🏷️',
    title: '10. 核心注解与组合式宏速查：Spring Boot 3 ↔ Vue 3',
    subtitle: '把后端的 @Annotation 声明式元编程映射到前端的 <script setup> 编译期宏与指令',
    summary:
      '初学者跨端读代码时最容易被满屏的符号吓住：后端靠 Java 注解（运行期反射/代理生效）声明路由、校验、事务与依赖注入；前端靠 Vue 3 编译器宏（构建期编译为高效渲染函数）声明组件入参、事件与响应式绑定。',
    rows: [
      {
        dimension: '生效时机与机制',
        vueSide: 'defineProps / defineEmits / v-model 在 Vite 编译阶段直接转换为标准 JS 代码，零运行时反射开销。',
        springSide: '@RestController / @Transactional / @Valid 保留在字节码中，由 Spring 启动扫描与动态代理在运行期拦截生效。',
        takeaway: 'Vue 宏无需 import 即可在 <script setup> 顶层直接调用；Spring 注解必须从 org.springframework.* 或 jakarta.* 显式 import。',
      },
      {
        dimension: '组件入参 vs 接口入参',
        vueSide: 'withDefaults(defineProps<{ title?: string }>(), { title: "默认" }) 声明父传子属性与默认值。',
        springSide: '@RequestParam(defaultValue = "0") int page / @PathVariable long id / @Valid @RequestBody DTO 声明 HTTP 入参。',
        takeaway: '两者都是“在入口处声明契约与默认值”，把脏数据挡在核心逻辑之外。',
      },
      {
        dimension: '依赖获取方式',
        vueSide: 'const store = useTaskStore() / const router = useRouter()（组合式函数 Composable 按需调用）。',
        springSide: 'private final TaskService service; + 构造器参数声明，由 IoC 容器启动时自动注入单例。',
        takeaway: 'Vue Composable 必须在 setup 顶层同步调用；Spring Bean 优先用 final 构造器注入，拒绝杂乱反射注入。',
      },
    ],
    vueCode: {
      title: 'Vue 3 <script setup lang="ts"> 主流标准组件写法',
      lang: 'typescript',
      code: `// 1. 编译期宏声明入参与事件（无需 import）
const props = defineProps<{ task: Task }>()
const emit = defineEmits<{ toggle: [id: number] }>()

// 2. 组合式函数获取全局 Store 与响应式派生状态
const store = useTaskStore()
const badge = computed(() => (props.task.done ? '已完成' : '待办'))`,
    },
    springCode: {
      title: 'Spring Boot 3 + Java 17 主流标准控制器与服务写法',
      lang: 'java',
      code: `@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskService service;
    public TaskController(TaskService service) { this.service = service; }

    @PatchMapping("/{id}")
    public ApiResponse<TaskResponse> toggle(
        @PathVariable long id,
        @Valid @RequestBody UpdateTaskRequest input
    ) {
        return ApiResponse.ok(service.update(id, input));
    }
}`,
    },
  },
]
