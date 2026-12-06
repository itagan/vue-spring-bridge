import type { StackComparisonPillar } from '@/types/learning'

const rawPillars: StackComparisonPillar[] = [
  {
    id: 'runtime',
    stage: 'L3',
    relatedPairId: 'pair-state',
    title: '1. 运行时与并发模型',
    subtitle: 'JS 单线程 EventLoop vs JVM 多线程与虚拟线程',
    summary:
      '前端开发者习惯了“单线程 + 异步回调/Promise”的零锁心智；而 Java 后端默认运行在多线程共享内存的 JVM 上，并发安全与线程阻塞是核心课题。',
    rows: [
      {
        dimension: '执行模型',
        vueSide: '浏览器主线程单线程执行 JS，I/O 与定时器交给宿主环境，通过微任务（Promise）与宏任务队列调度。',
        springSide: 'Servlet 容器（Tomcat）为每个 HTTP 请求分配独立工作线程，多请求并行执行同一份 Controller/Service 代码。',
        takeaway: 'Vue 里几乎不用考虑“两个组件同时修改同一个数组”，但 Spring Service 必须是无状态的，共享状态必须考虑线程安全。',
      },
      {
        dimension: '异步编排',
        vueSide: 'async/await 语法糖让异步像同步一样书写，Promise.all 并行等待多个 I/O，不阻塞 UI 渲染。',
        springSide: '传统阻塞 I/O 会占用 OS 线程；可用 CompletableFuture 做异步编排，或用 Java 21 Virtual Threads 实现高并发轻量阻塞。',
        takeaway: 'JS 的 await 挂起当前函数让出事件循环；Java 的 future.join() 会阻塞当前线程直到结果返回。',
      },
      {
        dimension: 'CPU 密集型任务',
        vueSide: '长循环会卡死页面交互（掉帧），需拆分成小任务或丢进 Web Worker。',
        springSide: '可利用多核 CPU 并行计算（如 parallelStream / 专用线程池），但要避免耗尽 Tomcat 请求线程池。',
        takeaway: '前端怕“卡主线程”，后端怕“线程池打满与死锁”。',
      },
    ],
    vueCodeTitle: 'Vue / TS：Promise.all 并行请求（非阻塞主线程）',
    vueCode: `async function loadDashboard() {
  // 两个请求同时发出，主线程继续响应用户点击与渲染
  const [tasksRes, statsRes] = await Promise.all([
    fetch('/api/tasks'),
    fetch('/api/tasks?done=true'),
  ])
  return {
    all: await tasksRes.json(),
    completed: await statsRes.json(),
  }
}`,
    springCodeTitle: 'Java：CompletableFuture 并行编排（线程池执行）',
    springCode: `public DashboardDto loadDashboard() {
    var allFuture = CompletableFuture.supplyAsync(() -> taskRepository.findAll());
    var doneFuture = CompletableFuture.supplyAsync(() -> taskRepository.findByDoneOrderByIdAsc(true));

    // 等待两个异步任务都完成，注意避免在请求线程中无超时阻塞
    CompletableFuture.allOf(allFuture, doneFuture).join();
    return new DashboardDto(allFuture.join(), doneFuture.join());
}`,
    pitfalls: [
      '后端初学者常在 @Service 类里定义可变成员变量（如 private List<Task> cache = new ArrayList<>()），多线程并发请求下会引发 ConcurrentModificationException 或脏数据。',
      '前端转后端时容易把 CompletableFuture.join() 当成 await，实际上 join() 会阻塞当前线程，高并发下应配合专用 Executor 或异步返回。',
    ],
    quiz: {
      id: 'quiz-runtime',
      prompt: '在 Spring Boot 默认配置下，为什么不要在 @Service 单例类中保存可变的用户请求状态字段？',
      options: [
        'Spring 不允许 @Service 类拥有任何字段',
        '所有 HTTP 请求线程共享同一个 @Service 单例实例，并发读写会产生线程安全问题',
        'JVM 会自动把 @Service 字段序列化到数据库',
      ],
      correctIndex: 1,
      explanation: 'Spring Bean 默认是 Singleton（单例）作用域，多个 Tomcat 请求线程会同时调用同一个 Service 实例的方法，因此业务状态应放在局部变量或数据库/事务中。',
    },
  },
  {
    id: 'types',
    stage: 'L1',
    relatedPairId: 'pair-contract',
    title: '2. 类型系统与数据契约',
    subtitle: 'TypeScript 结构类型（编译期消失）vs Java 名义类型（运行时存在）',
    summary:
      'TypeScript 的类型只在编译期检查，打包成 JS 后完全擦除；Java 的类与字段类型会保留在字节码中，是反射、Jackson 序列化与 Bean Validation 的基石。',
    rows: [
      {
        dimension: '类型检查机制',
        vueSide: '结构类型（Duck Typing）：只要对象形状匹配 interface 即可赋值，编译后类型信息全部消失。',
        springSide: '名义类型（Nominal Typing）：必须显式声明类或实现接口；泛型参数虽有擦除，但类、字段与注解保留在运行时。',
        takeaway: 'TS 的 as TaskResponse 不能保证后端返回的 JSON 真的符合格式；Java 的 Jackson 会严格按目标类构造并校验字段。',
      },
      {
        dimension: '数据建模方式',
        vueSide: '用 interface / type 描述 JSON 结构，不可变更新常用展开运算符 { ...task, done: true }。',
        springSide: '用 Java record 定义不可变 DTO（如 CreateTaskRequest），用 @Entity 类映射数据库表结构。',
        takeaway: '前后端联调时，TS interface 与 Java record 一一对应，是全栈契约的“共同语言”。',
      },
      {
        dimension: '外部数据校验',
        vueSide: '表单校验提升用户体验，但浏览器端任何校验都可被绕过；复杂外部 JSON 需用 Zod 等库做运行时校验。',
        springSide: '后端必须做最终守门员：在 DTO 上标注 @NotBlank、@Size，配合 @Valid 与 @RestControllerAdvice 返回 400。',
        takeaway: '前端校验是“体验优化”，后端校验是“安全底线”。',
      },
    ],
    vueCodeTitle: 'TypeScript：编译期契约与运行时边界',
    vueCode: `export interface CreateTaskRequest {
  title: string
  priority?: 'LOW' | 'MEDIUM' | 'HIGH'
}

// 注意：TS 类型在打包后不存在，无法阻止运行时传入空字符串
export function validateTitle(title: string): string | null {
  const cleaned = title.trim()
  if (!cleaned) return '请输入任务标题'
  if (cleaned.length > 80) return '标题最多 80 个字符'
  return null
}`,
    springCodeTitle: 'Java：Record DTO + Bean Validation 运行时校验',
    springCode: `public record CreateTaskRequest(
    @NotBlank(message = "请输入任务标题")
    @Size(max = 80, message = "标题最多 80 个字符")
    String title,
    TaskPriority priority
) {}

// Controller 入口标注 @Valid，不合法请求直接触发 400 统一异常
@PostMapping
public ApiResponse<TaskResponse> create(@Valid @RequestBody CreateTaskRequest input) {
    return ApiResponse.ok(service.create(input));
}`,
    pitfalls: [
      '前端用 TS 定义了 enum 或 union 类型，就以为后端一定不会收到非法值——必须由后端枚举反序列化与全局异常捕获兜底。',
      'Java 开发者学 TS 时容易寻找“类反射”或“运行时 instanceof Interface”，但 TS interface 在运行期根本不存在，只能用字段守卫（in / typeof）判断。',
    ],
    quiz: {
      id: 'quiz-types',
      prompt: '关于 TypeScript interface 与 Java record 的区别，以下哪项描述准确？',
      options: [
        'TypeScript interface 在浏览器运行时依然可以通过反射读取字段注解',
        'TypeScript 类型在编译为 JS 后会擦除，而 Java record 的组件类型与注解在运行时依然可用',
        'Java record 不能用于接收 HTTP JSON 请求体',
      ],
      correctIndex: 1,
      explanation: 'TS 是编译期静态类型检查；Java 的类元信息与注解保留到运行期，Spring MVC 和 Jackson 正是依赖这些元信息完成 JSON 绑定和 @Valid 校验。',
    },
  },
  {
    id: 'state',
    stage: 'L2',
    relatedPairId: 'pair-state',
    title: '3. 状态管理与持久化',
    subtitle: 'Vue 响应式 / Pinia vs Spring Bean / JPA / @Transactional',
    summary:
      '前端状态是“面向当前用户会话的内存视图”，随页面刷新重置或存入 localStorage；后端状态则是“面向所有用户的持久化真相”，核心在于数据库事务与一致性。',
    rows: [
      {
        dimension: '状态生命周期',
        vueSide: '组件局部状态（ref/computed）随组件销毁而释放；全局状态（Pinia）存活于单页应用生命周期，需持久化时写 localStorage。',
        springSide: 'HTTP 请求是无状态的；业务数据持久化在关系数据库（H2/PostgreSQL/MySQL），通过 JPA Repository 读写。',
        takeaway: 'Pinia 解决“多组件共享与响应式刷新”，JPA + DB 解决“多进程/重启后的数据持久与并发一致性”。',
      },
      {
        dimension: '变更驱动机制',
        vueSide: 'Vue 3 基于 ES Proxy 自动追踪依赖：修改 tasks.value，模板与 computed 自动局部重渲染。',
        springSide: 'JPA 在 @Transactional 事务提交时执行脏检查（Dirty Checking）并生成 SQL UPDATE；非事务方法不会自动回滚。',
        takeaway: '前端讲究“单向数据流 + 不可变/响应式更新”，后端讲究“ACID 事务边界 + 悲观/乐观锁”。',
      },
      {
        dimension: '实体与视图分离',
        vueSide: '直接把 API 返回的 Task 存入 Pinia，派生过滤列表用 computed，避免维护两份重复状态。',
        springSide: '数据库 Entity（@Entity）不直接暴露给前端，Service 层将其转换为 TaskResponse DTO，防止字段泄露或懒加载异常。',
        takeaway: '本项目的 TaskEntity 与 TaskResponse 分离，正是后端工程的重要最佳实践。',
      },
    ],
    vueCodeTitle: 'Vue + Pinia：响应式状态与派生列表',
    vueCode: `export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([])
  const filter = ref<'all' | 'open' | 'done'>('all')

  // 派生状态：只计算一次，不复制冗余数组
  const filteredTasks = computed(() => {
    if (filter.value === 'open') return tasks.value.filter(t => !t.done)
    if (filter.value === 'done') return tasks.value.filter(t => t.done)
    return tasks.value
  })

  return { tasks, filter, filteredTasks }
})`,
    springCodeTitle: 'Spring Service + JPA：声明式事务与实体转换',
    springCode: `@Service
public class TaskService {
    private final TaskRepository repository;

    @Transactional
    public TaskResponse update(long id, UpdateTaskRequest input) {
        TaskEntity entity = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("任务 #" + id + " 不存在"));
        if (input.done() != null) entity.setDone(input.done());
        // 事务提交时自动持久化变更，并映射为不可变 DTO 返回
        return TaskResponse.from(repository.save(entity));
    }
}`,
    pitfalls: [
      '后端在 spring.jpa.open-in-view=false（推荐）时，Controller 层已经脱离数据库事务，如果直接返回带有懒加载关联的 @Entity 会报错，必须转为 DTO。',
      '前端把同一份数据同时存在组件 ref 和 Pinia store 里，会导致界面状态不同步。',
    ],
    quiz: {
      id: 'quiz-state',
      prompt: '在本项目的后端实现中，为什么 TaskService 要将 TaskEntity 转换为 TaskResponse 再返回给前端？',
      options: [
        '解耦数据库表结构与 HTTP 契约，避免暴露内部实体细节或触发序列化/懒加载问题',
        '因为 Spring Boot 无法将普通 Java 类序列化为 JSON',
        '为了把数据存入浏览器的 localStorage',
      ],
      correctIndex: 0,
      explanation: 'Entity 服务于数据库持久化，DTO 服务于外部 API 契约。两者分离可以让表结构演进不破坏前端接口，也避免在事务外序列化实体关联出错。',
    },
  },
  {
    id: 'architecture',
    stage: 'L1',
    relatedPairId: 'pair-http',
    title: '4. 架构分层与请求通信',
    subtitle: 'Vue 组件/Router/Fetch 封装 vs Filter/Controller/Service/Advice',
    summary:
      '前端分层围绕“视图渲染与用户交互”，后端分层围绕“协议解析、业务编排与数据访问”。两端的拦截器/中间件思想高度对称。',
    rows: [
      {
        dimension: '路由分发',
        vueSide: 'Vue Router（Hash/History）拦截 URL 变化，匹配并渲染对应 View 组件，可在 beforeEach 守卫中检查权限。',
        springSide: 'DispatcherServlet 根据 HTTP Method + Path（如 @PatchMapping("/{id}")）路由到对应 Controller 方法。',
        takeaway: '前端路由控制“页面视图切换”，后端路由控制“API 资源操作”，两者互不干扰（开发期由 Vite proxy 桥接 /api）。',
      },
      {
        dimension: '横切关注点',
        vueSide: '在 api/client.ts 统一封装请求头、耗时统计、错误信封解析与模拟模式切换。',
        springSide: 'Filter（如 RequestTraceFilter）在进入 Controller 前后注入 X-Request-Id 与耗时；@RestControllerAdvice 统一把异常转为标准 JSON。',
        takeaway: '前端的 API 封装层 ↔ 后端的 Filter + GlobalExceptionHandler，承担着完全对称的“统一出入口”职责。',
      },
      {
        dimension: '分层职责',
        vueSide: 'View（页面编排）→ Component（展示与事件）→ Store（状态）→ API Client（网络通信）。',
        springSide: 'Controller（HTTP 绑定与校验）→ Service（事务与业务规则）→ Repository（JPA 数据访问）。',
        takeaway: 'Controller 不写 SQL，Vue 组件不直接拼装底层 fetch 细节。',
      },
    ],
    vueCodeTitle: 'Frontend API Client：统一请求追踪与错误解包',
    vueCode: `async function sendLiveRequest(method: HttpMethod, url: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return {
    status: response.status,
    requestId: response.headers.get('X-Request-Id') || 'local',
    durationMs: Number(response.headers.get('X-Duration-Ms') || 0),
    responseBody: await response.text(),
  }
}`,
    springCodeTitle: 'Spring Filter + Advice：请求追踪与全局异常兜底',
    springCode: `@Component
public class RequestTraceFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        long start = System.nanoTime();
        res.setHeader("X-Request-Id", UUID.randomUUID().toString().substring(0, 8));
        try {
            chain.doFilter(req, res);
        } finally {
            res.setHeader("X-Duration-Ms", String.valueOf((System.nanoTime() - start) / 1_000_000));
        }
    }
}`,
    pitfalls: [
      '前后端联调最常见的“跨域 CORS 报错”：开发期在 vite.config.ts 配置 server.proxy 转发 /api 到 8080，即可实现同源访问，无需后端盲目放开全部 Origin。',
      '在 Controller 方法里写满 try/catch 会让代码臃肿，应交给 @RestControllerAdvice 集中处理。',
    ],
    quiz: {
      id: 'quiz-arch',
      prompt: '开发期在 vite.config.ts 中配置 proxy: { "/api": "http://127.0.0.1:8080" } 的主要作用是什么？',
      options: [
        '把 Spring Boot 编译成 JavaScript 在浏览器中运行',
        '让前端开发服务器代理 /api 请求到后端，避免浏览器的跨域（CORS）限制',
        '自动在浏览器中创建 H2 数据库',
      ],
      correctIndex: 1,
      explanation: '浏览器访问 localhost:5173 时，直接请求 localhost:8080 会触发跨源限制。Vite 开发代理将 /api 请求在服务端转发到 8080，对浏览器而言依然是同源请求。',
    },
  },
  {
    id: 'engineering',
    stage: 'L2',
    relatedPairId: 'pair-build',
    title: '5. 工程化、构建与部署',
    subtitle: 'Vite / npm / ESM 静态打包 vs Maven / JAR / Spring Boot 自动装配',
    summary:
      '前端工程化的核心是“把 TS/Vue/CSS 编译打包为浏览器可缓存的静态资源”；后端工程化的核心是“依赖管理、自动装配、测试与打包为可执行的独立进程”。',
    rows: [
      {
        dimension: '依赖管理',
        vueSide: 'package.json 声明语义化版本范围，package-lock.json 精确锁定整个依赖树，CI 环境用 npm ci 复现一致安装。',
        springSide: 'pom.xml 继承 spring-boot-starter-parent 统一管理兼容版本（BOM），引入 starter 即可拉取整套经过验证的组件栈。',
        takeaway: 'npm 生态自由灵活但易碎片化，Maven + Spring Boot Starter 强调“约定优于配置”与版本稳定性。',
      },
      {
        dimension: '编译与运行产物',
        vueSide: '开发期 Vite 基于原生 ESM 按需编译秒级热更新；生产期 vue-tsc 类型检查 + Rollup 打包输出 dist/ 静态文件（HTML/JS/CSS）。',
        springSide: 'javac 编译为 .class 字节码，mvn package 打包为包含内嵌 Tomcat 的可执行 Fat JAR，通过 java -jar 直接运行。',
        takeaway: '前端产物由 Nginx/CDN/GitHub Pages 托管，后端产物是常驻内存的 JVM 服务进程。',
      },
      {
        dimension: '多环境配置',
        vueSide: '通过 .env / import.meta.env.MODE（如本项目的 pages 模式）在构建期注入公开配置。注意：前端打包产物里的变量对用户完全可见。',
        springSide: '通过 application.properties 与环境变量/Profile（spring.profiles.active）在启动或运行期注入，数据库密码等敏感信息只留在服务端。',
        takeaway: '绝不能把密钥或数据库凭证放进前端环境变量。',
      },
    ],
    vueCodeTitle: 'Frontend：package.json 与构建脚本',
    vueCode: `{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "typecheck": "vue-tsc --noEmit",
    "test": "vitest run"
  }
}`,
    springCodeTitle: 'Backend：pom.xml Starter 依赖声明',
    springCode: `<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>3.5.8</version>
</parent>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>
</dependencies>`,
    pitfalls: [
      '前端在 vite build 时如果跳过 vue-tsc，TypeScript 类型错误不会阻断 Rollup 打包，因此建议将 vue-tsc --noEmit 串联到 build 脚本中。',
      '部署到生产环境时，若前端静态资源与后端分开部署，必须由 Nginx 或网关将 /api/* 反向代理到 Spring Boot 端口。',
    ],
    quiz: {
      id: 'quiz-eng',
      prompt: '为什么不应该把第三方 API 密钥放进 Vite 的 VITE_ 开头的环境变量中？',
      options: [
        'Vite 会把 VITE_ 变量静态内联打包进浏览器可下载的 JS 文件中，任何人都能在 DevTools 中看到',
        'Vite 不支持在 TypeScript 中读取环境变量',
        '会导致 Maven 构建失败',
      ],
      correctIndex: 0,
      explanation: '前端构建产物最终运行在用户的浏览器里，所有内联环境变量都是公开的；敏感密钥必须保存在后端服务端配置中。',
    },
  },
  {
    id: 'security',
    stage: 'L3',
    relatedPairId: 'pair-http',
    title: '6. 认证、鉴权与安全边界',
    subtitle: 'Vue Router 守卫 / Token 携带 vs Spring Security / Session / JWT',
    summary:
      '前端的“登录拦截”只是为了优化跳转体验，浏览器端代码随时可被篡改；真正的权限边界必须建立在后端接口的认证过滤器与方法级鉴权之上。',
    rows: [
      {
        dimension: '身份凭证机制',
        vueSide: 'Cookie（HttpOnly 由浏览器自动携带）或 Authorization: Bearer <JWT>（由请求拦截器手动注入）。',
        springSide: '传统 Stateful Session（内存/Redis）或 Stateless JWT（Spring Security 解析签名并构建 SecurityContext）。',
        takeaway: 'HttpOnly Cookie 能防 XSS 窃取 Token，但需配合 SameSite / CSRF 防护；Bearer JWT 天生免疫 CSRF，但需妥善防 XSS。',
      },
      {
        dimension: '路由与接口守卫',
        vueSide: 'router.beforeEach 检查 Pinia 中的登录态与角色，未登录重定向到 /login，并隐藏无权限按钮。',
        springSide: 'SecurityFilterChain 配置 URL 规则（如 .requestMatchers("/api/admin/**").hasRole("ADMIN")）或 @PreAuthorize。',
        takeaway: '前端隐藏按钮只是“UI 礼貌”，后端 @PreAuthorize 才是“安全底线”。',
      },
      {
        dimension: '常见 Web 安全防护',
        vueSide: 'Vue 模板 {{ }} 默认转义 HTML 防 XSS；避免直接 v-html 渲染不可信用户输入。',
        springSide: '配置精确的 CORS 白名单（AllowedOrigins）、密码必须用 BCryptPasswordEncoder 哈希存储，绝不返回明文或堆栈。',
        takeaway: '前后端共同守卫边界：前端防脚本注入与误跳转，后端防越权、重放与敏感信息泄露。',
      },
    ],
    vueCodeTitle: 'Vue Router + Fetch：导航守卫与统一携带 Token',
    vueCode: `router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

// 请求拦截器中统一附带凭证，遇到 401 自动登出
async function authFetch(url: string, init: RequestInit = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { ...init.headers, Authorization: \`Bearer \${getToken()}\` },
  })
  if (res.status === 401) router.push('/login')
  return res
}`,
    springCodeTitle: 'Spring Security：无状态 API 鉴权规则示例',
    springCode: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable()) // 纯 Bearer Token 无状态接口可关闭 CSRF
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .requestMatchers(HttpMethod.DELETE, "/api/tasks/**").hasRole("ADMIN")
            .anyRequest().authenticated()
        )
        .build();
}`,
    pitfalls: [
      '仅在前端做了菜单隐藏或 router.beforeEach，后端接口却没校验角色，攻击者用 curl 直接请求 DELETE /api/tasks/1 依然能成功。',
      '把 JWT 存在 localStorage 时一旦页面存在 XSS 漏洞即可被脚本读走；高安全场景优先考虑 HttpOnly + Secure + SameSite Cookie。',
    ],
    quiz: {
      id: 'quiz-security',
      prompt: '如果前端已经在 Vue Router 中拦截了普通用户访问 /admin 页面，后端 Spring Boot 还需要鉴权吗？',
      options: [
        '不需要，Vue Router 已经阻止了页面渲染',
        '必须需要，因为任何人都可以绕过浏览器界面，直接用 curl 或 Postman 请求后端 /api/admin/** 接口',
        '只需要在 Vite proxy 里配置拦截即可',
      ],
      correctIndex: 1,
      explanation: '浏览器端的一切校验和路由守卫都能被绕过，后端必须在 HTTP 入口层（如 Spring Security）对每个受保护接口执行独立的认证与权限校验。',
    },
  },
  {
    id: 'testing',
    stage: 'L2',
    relatedPairId: 'pair-tests',
    title: '7. 测试策略与调试排障',
    subtitle: 'Vitest / @vue/test-utils / DevTools vs JUnit 5 / MockMvc / JVM 调试',
    summary:
      '全栈工程师的信心来自自动化测试金字塔。前端侧重“纯函数 + 组件渲染/交互 + API 契约模拟”；后端侧重“Service 单元测试 + MockMvc 集成测试（联动真实 H2/Validation）”。',
    rows: [
      {
        dimension: '单元测试与组件测试',
        vueSide: 'Vitest 测试 Pinia Store 与工具函数；@vue/test-utils 的 mount() 在 jsdom 中挂载组件并断言 DOM 与事件。',
        springSide: 'JUnit 5（@Test）测试 Service 业务规则，配合 Mockito 隔离外部依赖，或直接注入内存 H2 验证真实 SQL。',
        takeaway: '本仓库的 app.spec.ts 与 TaskControllerTest.java 分别代表了两端的标准测试写法。',
      },
      {
        dimension: 'HTTP 契约与集成验证',
        vueSide: '在测试中 Mock fetch 或用 demoApi 验证 200/400/404 信封解析；端到端流程可用 Playwright 驱动真实浏览器。',
        springSide: '@SpringBootTest + @AutoConfigureMockMvc 无需启动真端口即可走完 Filter → Controller → @Valid → Service → JPA 全链路。',
        takeaway: 'MockMvc 既快又能真实触发 Jackson 反序列化、@Valid 校验和 @RestControllerAdvice。',
      },
      {
        dimension: '日常调试与排障路径',
        vueSide: 'Chrome DevTools（Network 看请求/状态码，Console 看报错，Vue Devtools 看响应式状态与 Pinia）。',
        springSide: 'IDE 断点调试、查看 Spring 启动日志与 Hibernate SQL，或用 curl / httpie 直接复现接口问题。',
        takeaway: '联调报错时“先看 Network 状态码和响应体，再决定查前端还是查后端”。',
      },
    ],
    vueCodeTitle: 'Frontend Vitest：测试 Pinia Store 与组件渲染（本仓库真实用例）',
    vueCode: `it('orders DualCodeCompare columns based on learning direction', async () => {
  const store = useLearningStore()
  const wrapper = mount(DualCodeCompare, {
    slots: { vue: '<span>VUE</span>', spring: '<span>SPRING</span>' },
  })
  expect(wrapper.text()).toBe('VUESPRING')
  store.setDirection('java-to-vue')
  await wrapper.vm.$nextTick()
  expect(wrapper.text()).toBe('SPRINGVUE')
})`,
    springCodeTitle: 'Backend MockMvc：验证校验失败与统一异常信封（本仓库真实用例）',
    springCode: `@Test
void blankTitleReturns400ValidationEnvelope() throws Exception {
    mockMvc.perform(post("/api/tasks")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\\"title\\":\\"   \\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.success").value(false))
        .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"))
        .andExpect(jsonPath("$.error.fieldErrors.title").value("请输入任务标题"));
}`,
    pitfalls: [
      '前端测试里只测了“正常 200 返回”，漏测 400/404/网络断开时的错误提示与 loading 状态恢复（finally 块）。',
      '后端测试里过度 Mock Repository，导致 JPA 查询方法名拼写错误或 @Column 长度限制直到上线才暴露；用 H2 跑 MockMvc 集成测试能提前兜住。',
    ],
    quiz: {
      id: 'quiz-testing',
      prompt: '在 Spring Boot 中使用 @AutoConfigureMockMvc 编写测试有什么优势？',
      options: [
        '它会自动启动一个真实的 Chrome 浏览器点击页面',
        '无需监听真实网络端口，即可完整测试 Filter、Controller 路由、@Valid 校验、@RestControllerAdvice 与 JPA/H2 链路',
        '它可以替代前端的 TypeScript 类型检查',
      ],
      correctIndex: 1,
      explanation: 'MockMvc 模拟 DispatcherServlet 分发请求，能以极快的速度验证完整的后端 HTTP 契约、状态码、JSON 序列化和数据库持久化。',
    },
  },
  {
    id: 'performance',
    stage: 'L3',
    relatedPairId: 'pair-deploy',
    title: '8. 数据库性能、缓存与并发写',
    subtitle: '前端请求瀑布流 / SWR 缓存 vs 后端 N+1 查询 / 索引 / 乐观锁',
    summary:
      '系统进入中大型流量阶段后，前端的瓶颈在于网络请求瀑布流与大数据列表渲染，后端的瓶颈在于数据库 N+1 查询、慢 SQL 与并发覆盖写。',
    rows: [
      {
        dimension: '请求与查询优化',
        vueSide: '避免串行 await 瀑布流，使用 Promise.all 并行或按需分页/虚拟滚动减少 DOM 压力。',
        springSide: '警惕 JPA 懒加载导致的 N+1 SQL，使用 @EntityGraph / JOIN FETCH 一次查出关联，并始终用 Pageable 分页。',
        takeaway: '前端要消灭“串行请求瀑布”，后端要消灭“循环查库（N+1）”。',
      },
      {
        dimension: '缓存与一致性',
        vueSide: '在内存/Pinia 或 TanStack Query 中缓存列表（stale-while-revalidate），变更后主动失效并重拉。',
        springSide: '高频读数据引入 Spring Cache + Redis，更新/删除时通过 @CacheEvict 或延迟双删保持一致。',
        takeaway: '缓存的核心难题永远不是“怎么存”，而是“数据变更后何时失效”。',
      },
      {
        dimension: '并发写冲突',
        vueSide: '提交按钮禁用防连点（pending 锁），或防抖（debounce）搜索输入，避免重复请求。',
        springSide: '多用户同时改同一条记录时，在实体增加 @Version 乐观锁字段，冲突时捕获 ObjectOptimisticLockingFailureException。',
        takeaway: '前端防连点只能防住“同一个人的手抖”，后端 @Version 才能防住“两个人的并发覆盖”。',
      },
    ],
    vueCodeTitle: 'Frontend：防连点 + 并行拉取 + 游标/分页参数',
    vueCode: `async function loadPage(page: number, size = 20) {
  if (pending.value) return // 防连点
  pending.value = true
  try {
    const res = await fetch(\`/api/tasks?page=\${page}&size=\${size}\`)
    return await res.json()
  } finally {
    pending.value = false
  }
}`,
    springCodeTitle: 'Backend：@Version 乐观锁 + Pageable 分页 + @EntityGraph',
    springCode: `@Entity
public class TaskEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version // 每次 UPDATE 自动校验并递增版本号，防止并发覆盖
    private Long version;
}

public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    Page<TaskEntity> findByDone(boolean done, Pageable pageable);
}`,
    pitfalls: [
      '在 for 循环里调用 repository.findById() 或触发 @OneToMany 懒加载，100 条数据会发出 101 条 SQL，直接拖垮数据库。',
      '接口不加分页直接 findAll() 返回几万条 JSON，不仅后端 OOM，前端渲染 DOM 也会瞬间卡死。',
    ],
    quiz: {
      id: 'quiz-perf',
      prompt: '在 JPA 实体中添加 @Version 字段的主要作用是什么？',
      options: [
        '记录当前 Spring Boot 的版本号',
        '实现乐观锁，防止两个并发请求同时修改同一条记录时发生静默覆盖',
        '自动把数据缓存到浏览器 localStorage',
      ],
      correctIndex: 1,
      explanation: '@Version 会在 UPDATE SQL 的 WHERE 条件中带上当前版本号，若期间已被他人修改则影响行数为 0 并抛出乐观锁异常。',
    },
  },
]

const stageOrder = { L1: 1, L2: 2, L3: 3 } as const

export const stackComparisons: StackComparisonPillar[] = [...rawPillars]
  .sort((a, b) => stageOrder[a.stage] - stageOrder[b.stage])
  .map((item, idx) => ({
    ...item,
    title: `${idx + 1}. ${item.title.replace(/^\d+\.\s*/, '')}`,
  }))
