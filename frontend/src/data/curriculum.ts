import type { LearningDirection, Lesson, Track } from '@/types/learning'

export const tracks: Record<LearningDirection, Track> = {
  'vue-to-java': {
    id: 'vue-to-java',
    label: '前端学后端 · Java 17 & Spring Boot',
    audience: '熟悉 JS / TS / Vue，想系统入门并独立开发 Spring Boot 后端服务',
    promise:
      '不背八股文！直接从你熟悉的 TypeScript、Pinia、Vite 出发，一步步映射到 Java 强类型、Maven 工程化、Spring IoC、JPA 事务与并发锁。',
    knownLang: 'Vue 3 / TypeScript',
    targetLang: 'Java 17 / Spring Boot',
    modules: [
      {
        id: 'fe-m1',
        title: '模块 1 · 心智切换：从浏览器单线程到 JVM 强类型',
        summary: '打破动态语言惯性，掌握 Java 变量、空值、相等比较与现代控制流。',
        lessons: [
          {
            id: 'fe-1-1',
            title: '静态强类型变量：const/let 映射到 final/var',
            stage: 'L1',
            minutes: 6,
            goals: [
              '区分 Java 17 的编译期强类型推断 var 与 JS 旧式弱类型 var',
              '掌握基本类型（int/long/boolean）与包装类（Integer/Long/Boolean）的内存语义',
            ],
            bridge: {
              known: 'TS const / let（编译后擦除）',
              target: 'Java final / var（字节码真实保留类型）',
              explain:
                '在 TS 里类型只是开发期的尺子；在 Java 里每个变量在编译期就确定了精确内存布局，var 只是让编译器帮你省写左侧重复类名。',
            },
            blocks: [
              {
                type: 'syntax',
                title: '声明变量与作用域',
                focusNote: '从前端切到 Java 17：先把 var 从“旧式雷区”平反——Java 的 var 是安全的编译期静态类型推断（仅限方法内局部变量使用，类字段和方法参数仍写显式类型）。',
              },
              { type: 'magic', id: 'magic-boolean' },
            ],
            takeaways: [
              '能不重赋值就加 final（对应 const）；局部类型明显时可用 Java var 保持简洁。',
              '基本类型 boolean 默认是 false 不能为 null；接口部分更新（PATCH）DTO 务必用包装类 Boolean！',
            ],
          },
          {
            id: 'fe-1-2',
            title: '告别隐式转换：== 陷阱、Objects.equals 与判空',
            stage: 'L1',
            minutes: 7,
            goals: [
              '避开前端转 Java 头号大坑：永远不要用 == 比较两个 String！',
              '掌握无 Truthy/Falsy 世界里的判空与默认值兜底写法',
            ],
            bridge: {
              known: 'JS === 与 ?. / ?? 空值运算符',
              target: 'Objects.equals(a, b) 与 Optional / requireNonNullElse',
              explain:
                'JS 对字符串用 === 直接比内容；Java 的 == 对引用类型比的是“是不是同一个内存地址”，比内容必须调用 equals！',
            },
            blocks: [
              {
                type: 'syntax',
                title: '相等比较（== / === / equals）',
                focusNote: '前端写惯了 role === "ADMIN"，初写 Java 极易顺手写出 role == "ADMIN"——编译不报错但运行期偶发失效（取决于字符串常量池），请养成肌肉记忆写 "ADMIN".equals(role) 或 Objects.equals(role, "ADMIN")！',
              },
              { type: 'syntax', title: '默认值与空值兜底' },
              { type: 'syntax', title: '真假值与逻辑短路（Truthy/Falsy）' },
            ],
            takeaways: [
              '比较两个对象或字符串一律优先写 Objects.equals(a, b)，既比内容又天然防 null 空指针。',
              'Java 的 if (...) 里只能放 boolean 表达式，不能像 JS 那样直接写 if (str) 或 if (list.length)。',
            ],
          },
          {
            id: 'fe-1-3',
            title: '字符串格式化、高精度金额与 Java 17 switch',
            stage: 'L1',
            minutes: 6,
            goals: [
              '掌握 String.formatted()、多行文本块与 Java 17 箭头 switch 表达式',
              '学会在后端用 BigDecimal 字符串构造器安全计算金额',
            ],
            bridge: {
              known: 'TS 模板字符串 `${x}` 与联合分支 switch',
              target: '"#%d".formatted(id) 与 switch (p) { case HIGH -> ... }',
              explain:
                'Java 17 现代语法已告别冗长刻板印象：支持箭头 switch 直接返回值（无需写 break），多行 SQL/JSON 用 """ 文本块直观书写。',
            },
            blocks: [
              { type: 'syntax', title: '字符串插值' },
              { type: 'syntax', title: '条件、逻辑分支与 switch' },
              { type: 'syntax', title: '数字与精度' },
            ],
            takeaways: [
              '涉及钱和税率计算时，严禁 double 直接相加，用 new BigDecimal("0.1") 字符串构造。',
              '优先使用 Java 17 的 case X -> 语法，彻底杜绝忘写 break 穿透的陈年 Bug。',
            ],
          },
        ],
      },
      {
        id: 'fe-m2',
        title: '模块 2 · 数据建模与集合流：从 JSON 字面量到 Record 与 Stream',
        summary: '学会没有随手 {} 字面量时，如何优雅定义 DTO、枚举并链式处理列表。',
        lessons: [
          {
            id: 'fe-2-1',
            title: '告别裸对象：用 Java Record、Enum 与名义接口建模',
            stage: 'L1',
            minutes: 8,
            goals: [
              '用一行 Java 17 record 替代冗长的传统 POJO getter/setter',
              '理解 TS 结构类型（形状匹配）与 Java 名义类型（显式 implements）的本质区别',
            ],
            bridge: {
              known: 'TS interface Task + 联合字面量 "LOW" | "HIGH"',
              target: 'Java record Task(...) + enum TaskPriority',
              explain:
                'TS 编译后接口全部消失；Java record 是运行期真实存在的不可变类，Jackson 靠它的字节码元数据把 JSON 自动反序列化为强类型对象。',
            },
            blocks: [
              {
                type: 'pillar',
                id: 'types',
                focusNote: '前端视角看后端：为什么 Spring 只需在参数前标一个 @Valid 就能自动校验字段？因为 Java record/class 的类型与注解在运行期字节码里真实存在，框架可通过反射读取！',
              },
              { type: 'syntax', title: '对象与记录' },
              { type: 'syntax', title: '联合类型与枚举' },
            ],
            takeaways: [
              'Java record 的字段读取方法是 task.title()（不带 get 前缀）。',
              '跨端枚举建议前后端统一约定大写英文常量（LOW / MEDIUM / HIGH）。',
            ],
          },
          {
            id: 'fe-2-2',
            title: '集合体系：不可变 List.of、ArrayList 与 HashMap',
            stage: 'L1',
            minutes: 7,
            goals: [
              '分清只读集合 List.of() 与可变集合 new ArrayList<>()，避免运行期报错',
              '把 JS 动态键值对象 obj[key] 切换为类型安全的 Map<K, V> 操作',
            ],
            bridge: {
              known: 'JS Array [] 与 Record<string, number>',
              target: 'List / ArrayList 与 Map / HashMap',
              explain:
                'JS 一个 Array 包打天下；Java 把“接口契约（List/Map）”与“底层数据结构实现（ArrayList/HashMap/LinkedHashSet）”严格解耦。',
            },
            blocks: [
              { type: 'syntax', title: '集合创建与增删改' },
              { type: 'syntax', title: '动态对象 obj[key] ↔ Java Map' },
              { type: 'syntax', title: '频次统计与累加' },
            ],
            takeaways: [
              'List.of(...) 返回的是不可变列表，调用 .add() 会直接抛 UnsupportedOperationException！',
              '统计分组计数用 map.merge(key, 1, Integer::sum) 一行搞定。',
            ],
          },
          {
            id: 'fe-2-3',
            title: 'Stream 流水线：把 arr.filter().map() 翻译成地道 Java',
            stage: 'L2',
            minutes: 8,
            goals: [
              '熟练编写 .stream().filter(...).map(...).toList() 与方法引用 Task::title',
              '理解 Optional<T> 如何替代 undefined 强制调用方安全处理“查不到”',
            ],
            bridge: {
              known: 'tasks.filter(t => t.done).map(t => t.title) / tasks.find(...)',
              target: 'tasks.stream().filter(Task::done).map(Task::title).toList()',
              explain:
                'JS 数组每一步都会分配一个中间新数组；Java Stream 是惰性流水线，直到遇到终端操作 .toList() / .findFirst() 才一次合并遍历。',
            },
            blocks: [
              {
                type: 'syntax',
                title: '筛选与映射',
                focusNote: '写完 .filter(...).map(...) 千万别忘了末尾加上 .toList()！Java Stream 是惰性流水线，不加终端操作的话，前面的代码一行都不会执行。',
              },
              { type: 'syntax', title: '查找单项' },
              { type: 'syntax', title: '分组' },
            ],
            takeaways: [
              '查单条记录返 Optional<Task>，接 .orElseThrow(() -> new ResourceNotFoundException(id)) 是后端最优雅的标准写法。',
            ],
          },
        ],
      },
      {
        id: 'fe-m3',
        title: '模块 3 · 函数、异常与线程模型：从 EventLoop 到多线程 JVM',
        summary: '掌握 Lambda、受检异常，并建立后端最关键的“多线程共享内存”安全红线。',
        lessons: [
          {
            id: 'fe-3-1',
            title: '方法重载、函数式接口与异常体系',
            stage: 'L2',
            minutes: 7,
            goals: [
              '学会用同名不同参的“方法重载”替代 JS 默认参数',
              '区分 RuntimeException（自动回滚事务）与受检异常 Checked Exception',
            ],
            bridge: {
              known: 'TS 箭头回调 (x) => y 与单一 catch (e: unknown)',
              target: 'Function<T, R> Lambda 与多分支 catch + 全局异常处理器',
              explain:
                '业务代码一般抛自定义非受检异常（如 ResourceNotFoundException），交由顶层 @RestControllerAdvice 统一转成 HTTP 404 JSON。',
            },
            blocks: [
              { type: 'syntax', title: '函数、箭头函数与方法重载' },
              { type: 'syntax', title: '捕获异常' },
              { type: 'syntax', title: '受检异常 vs 非受检异常' },
            ],
            takeaways: [
              '不要在 Controller 里到处写 try/catch 吞异常，抛出去让全局处理器统一格式化响应！',
            ],
          },
          {
            id: 'fe-3-2',
            title: '并发心智巨变：单线程 async/await vs Tomcat 线程池',
            stage: 'L3',
            minutes: 9,
            goals: [
              '理解为什么每个 HTTP 请求都在独立 JVM 线程中并发执行同一个 @Service 单例',
              '牢记绝对不在 @Controller / @Service 字段里保存可变用户数据',
            ],
            bridge: {
              known: '浏览器单线程事件循环（await 让出主线程，无锁）',
              target: 'JVM 多线程共享内存（每个请求独立线程，共享单例 Bean）',
              explain:
                '在 Vue Pinia 里存 tasks 数组只属于当前浏览器标签页；若在 Spring Service 字段里写 private List<Task> list，全网所有用户的请求会互相覆盖甚至并发崩溃！',
            },
            blocks: [
              { type: 'pillar', id: 'runtime' },
              { type: 'syntax', title: '异步结果' },
            ],
            takeaways: [
              'Spring Bean 必须是无状态的（只有 final 注入依赖），请求数据走方法参数与局部变量，共享状态进数据库或 Redis。',
            ],
          },
        ],
      },
      {
        id: 'fe-m4',
        title: '模块 4 · Java & Spring 工程化：从 npm + Vite 到 Maven 全家桶',
        summary: '彻底搞懂后端目录结构、pom.xml 依赖为什么不写版本号，以及 mvn 生命周期。',
        lessons: [
          {
            id: 'fe-4-1',
            title: '工程目录全景对照：frontend/ vs backend/',
            stage: 'L1',
            minutes: 7,
            goals: [
              '熟悉 Maven 标准目录 src/main/java、src/main/resources 与 src/test/java',
              '理解 Java 包名（package）与磁盘文件夹强制一一对应的规则',
            ],
            bridge: {
              known: 'frontend/src/{views,stores,api,types} + vite.config.ts',
              target: 'backend/src/main/java/... + resources/application.properties',
              explain:
                '点击下方双侧目录树的任意文件，立刻看到它在你熟悉的 Vue 工程中对应哪个角色。',
            },
            blocks: [
              { type: 'tree' },
              { type: 'eng', id: 'eng-structure' },
              { type: 'syntax', title: '文件组织与 public 导出规则' },
            ],
            takeaways: [
              '打开任何 Spring Boot 项目，先看 pom.xml 看用了什么组件，再找 *Application.java 和 application.properties。',
            ],
          },
          {
            id: 'fe-4-2',
            title: 'pom.xml、Starter BOM 与 Maven 构建生命周期',
            stage: 'L2',
            minutes: 8,
            goals: [
              '读懂 pom.xml 中 spring-boot-starter-* 如何一行配齐整套兼容库',
              '掌握 mvn spring-boot:run、mvn test 与 mvn clean package 线性阶段',
            ],
            bridge: {
              known: 'package.json + node_modules + npm run build',
              target: 'pom.xml + ~/.m2 全局缓存 + mvn package -> Fat JAR',
              explain:
                'npm run build 只打包不跑测试；而 Maven 的 package 阶段会自动先执行 compile 和全部单元测试！',
            },
            blocks: [
              { type: 'eng', id: 'eng-deps' },
              { type: 'eng', id: 'eng-lifecycle' },
              { type: 'eng', id: 'eng-config' },
            ],
            takeaways: [
              '后端没有项目内的 node_modules 目录，所有 JAR 缓存在用户目录 ~/.m2/repository 多项目共享。',
              '敏感数据库密码放在环境变量里由 ${DB_PASSWORD} 注入，绝不硬编码提交仓库。',
            ],
          },
        ],
      },
      {
        id: 'fe-m5',
        title: '模块 5 · Spring Boot 核心机制：IoC 容器、分层路由与统一拦截',
        summary: '拆解“不用 new 就能调 Service”的黑魔法，走读本仓库真实 Controller 与全局异常处理源码。',
        lessons: [
          {
            id: 'fe-5-1',
            title: '破除黑魔法：自动装配与构造器依赖注入（IoC / DI）',
            stage: 'L1',
            minutes: 8,
            goals: [
              '看懂 @SpringBootApplication 启动时如何扫描包并创建单例 Bean 容器',
              '掌握官方推荐的“构造器注入”写法（无需 @Autowired 字段反射）',
            ],
            bridge: {
              known: 'main.ts 里 app.use(pinia) + 组件内 useTaskStore()',
              target: '@Service / @RestController 注解注册 + 构造器自动传入单例',
              explain:
                '控制反转（IoC）就是“别自己 new 依赖，在构造器参数里声明你要什么，Spring 容器启动时按依赖拓扑顺序帮你组装好”。',
            },
            blocks: [
              { type: 'magic', id: 'magic-ioc' },
              { type: 'magic', id: 'magic-autoconfig' },
              { type: 'eng', id: 'eng-bootstrap' },
              {
                type: 'eng',
                id: 'eng-annotations',
                focusNote: '把后端满屏的 @RestController / @Service / @Valid / @Transactional 与你熟悉的 Vue 3 编译宏放到一张表里对位，再看源码会豁然开朗！',
              },
            ],
            takeaways: [
              '所有业务类必须放在 BridgeApplication 所在包（learn.bridge）或其子包下，否则不会被扫描进容器。',
            ],
          },
          {
            id: 'fe-5-2',
            title: 'REST 路由、DTO @Valid 校验与 @RestControllerAdvice',
            stage: 'L1',
            minutes: 9,
            goals: [
              '对照本仓库真实源码掌握 @GetMapping/@PostMapping/@PatchMapping 参数绑定',
              '用 @Valid + @NotBlank 拦截脏入参，并用 @RestControllerAdvice 返回统一错误信封',
            ],
            bridge: {
              known: 'api/client.ts 统一发请求 + 前端表单校验',
              target: 'TaskController 接收 DTO + GlobalExceptionHandler 统一兜底',
              explain:
                '前端校验防君子（提升体验），后端 @Valid 校验防小人（任何绕过页面直接发的 HTTP 请求都会被挡在 Service 之外返回 400）。',
            },
            blocks: [
              { type: 'pillar', id: 'architecture' },
              { type: 'pair', id: 'pair-contract' },
              { type: 'pair', id: 'pair-http' },
            ],
            takeaways: [
              '永远不要把数据库 @Entity 直接当作 Controller 入参或返回值！用 record DTO 隔离接口契约与表结构。',
            ],
          },
        ],
      },
      {
        id: 'fe-m6',
        title: '模块 6 · 数据库持久化：Spring Data JPA、事务与乐观锁',
        summary: '看懂空接口怎么自动变成 SQL，理解 @Transactional 原子回滚与 409 并发防覆盖。',
        lessons: [
          {
            id: 'fe-6-1',
            title: 'Entity 实体映射与零实现类的 JpaRepository',
            stage: 'L2',
            minutes: 8,
            goals: [
              '理解 @Entity、@Id、@Enumerated(EnumType.STRING) 如何映射数据库表',
              '掌握 Spring Data JPA 方法名派生查询与 Pageable 分页',
            ],
            bridge: {
              known: 'Pinia 内存数组过滤 tasks.filter(...) 与前端切片分页',
              target: 'TaskRepository 生成 WHERE / LIMIT OFFSET SQL 在数据库侧执行',
              explain:
                '数据量上万后不能全拉到内存过滤；继承 JpaRepository 后只需声明方法签名，Spring 动态代理自动生成参数化防注入 SQL。',
            },
            blocks: [
              { type: 'magic', id: 'magic-jpa' },
              { type: 'pillar', id: 'state' },
              {
                type: 'eng',
                id: 'eng-orm',
                focusNote: '国内 Java 面试与实战高频追问：什么时候选 JPA（如本仓库），什么时候选 MyBatis-Plus？下方表格与双流派代码一次性讲透！',
              },
            ],
            takeaways: [
              '枚举字段务必加 @Enumerated(EnumType.STRING) 存字符串，切勿用默认序号（否则调整枚举顺序全表错乱）！',
            ],
          },
          {
            id: 'fe-6-2',
            title: '@Transactional 事务边界与 @Version 乐观锁防并发覆盖',
            stage: 'L3',
            minutes: 9,
            goals: [
              '对照 TaskService 真实源码理解事务原子回滚与 JPA 脏检查自动 UPDATE',
              '看懂两个用户同时编辑同一条任务时，@Version 如何抛出 409 防止静默丢数据',
            ],
            bridge: {
              known: 'Git push 落后远端时拒绝覆盖（需先 pull 最新版本）',
              target: 'JPA @Version 乐观锁：UPDATE ... WHERE id=? AND version=?',
              explain:
                '每次修改任务都会校验前端传来的 version 是否等于数据库当前 version；若已被别人抢先改过，更新行数为 0，立即返回 HTTP 409 Conflict！',
            },
            blocks: [
              { type: 'pair', id: 'pair-state' },
              { type: 'pillar', id: 'performance' },
            ],
            takeaways: [
              '读多写少用 @Version 乐观锁；写冲突极高频或扣减库存需配合原子 UPDATE 或悲观锁。',
            ],
          },
        ],
      },
      {
        id: 'fe-m7',
        title: '模块 7 · 全栈联调、自动化测试与生产部署',
        summary: '亲手跑通全栈请求轨迹，掌握 MockMvc 集成测试、安全鉴权与 Docker + Nginx 上线。',
        lessons: [
          {
            id: 'fe-7-1',
            title: '动手演练：跑通 6 阶段请求链路与联调排障',
            stage: 'L2',
            minutes: 10,
            goals: [
              '在链路实验室亲手触发 201 创建、PATCH 更新、400 校验拦截、404 与 409 乐观锁冲突',
              '通过 X-Request-Id 与 SQL 轨迹定位问题发生在前端还是后端哪一层',
            ],
            bridge: {
              known: 'Chrome DevTools Network 面板看请求响应',
              target: '全栈 6 层代码跳转 + 实时参数化 SQL 透视',
              explain:
                '联调报错先看 HTTP 状态码：400 查入参契约/枚举，404 查路径与 ID，409 查并发版本，500 查后端堆栈。',
            },
            blocks: [
              {
                type: 'lab',
                steps: [
                  '进入链路实验室，先点击「新增任务 (POST)」观察 201 响应与 INSERT SQL',
                  '点击「400 校验失败」与「400 枚举错误」，观察请求在 Controller 层即被拦截（未触发 SQL）',
                  '点击「409 并发冲突」，观察 version 乐观锁校验失败的完整双侧轨迹',
                ],
              },
              { type: 'playbook' },
            ],
            takeaways: [
              '善用响应头 X-Request-Id 与 X-Duration-Ms，生产环境前后端日志秒级串联。',
            ],
          },
          {
            id: 'fe-7-2',
            title: '认证鉴权闭环：JWT Bearer 令牌 ↔ Spring Security 过滤链',
            stage: 'L3',
            minutes: 9,
            goals: [
              '理清前端 router.beforeEach（体验层守卫）与后端 SecurityFilterChain（安全底线）的职责分工',
              '掌握无状态 JWT 鉴权铁律：后端必须从已验签的 @AuthenticationPrincipal 取 userId，严禁信任前端入参',
            ],
            bridge: {
              known: '前端登录态 Pinia + fetch 携带 Authorization 头',
              target: 'Spring Security 无状态 FilterChain + SecurityContext 身份注入',
              explain:
                '隐藏前端按钮或拦截路由只能防误操作；任何人都可用 curl 伪造请求，因此后端每次请求都必须在过滤器链验签 Token 并校验数据归属权（防越权 IDOR）。',
            },
            blocks: [
              {
                type: 'pillar',
                id: 'security',
                focusNote: '前端转后端最易犯的安全漏洞：写 updateTask(Long userId, Long taskId) 直接把 userId 放进请求 JSON 让前端传——攻击者改成别人的 ID 就能篡改他人数据！',
              },
              { type: 'syntax', title: 'JWT 令牌传递与无状态鉴权' },
              { type: 'syntax', title: 'Vue Router 导航守卫 ↔ 后端拦截器' },
            ],
            takeaways: [
              '记住状态码语义：401 Unauthorized = 未登录或 Token 失效（去重登）；403 Forbidden = 已登录但无权访问该资源。',
            ],
          },
          {
            id: 'fe-7-3',
            title: '后端集成测试（MockMvc）与多阶段容器部署',
            stage: 'L3',
            minutes: 9,
            goals: [
              '对比 Vitest 与 @SpringBootTest + MockMvc 全链路数据库回滚测试',
              '掌握 Dockerfile Maven+JRE 多阶段构建与 Nginx 同源反向代理上线',
            ],
            bridge: {
              known: 'Vitest 测试 + Vite build 静态包',
              target: 'MockMvc 集成测试 + 多阶段 Docker JRE 镜像 + Nginx 反代',
              explain:
                '生产部署标准形态：Nginx 托管前端 dist/ 静态文件，并把同域 /api/ 请求反向代理给后端 Spring Boot 容器，天然消灭跨域。',
            },
            blocks: [
              { type: 'pair', id: 'pair-tests' },
              { type: 'pair', id: 'pair-deploy' },
            ],
            takeaways: [
              '恭喜完成前端学后端主线！随时可使用顶部「速查」或 Cmd+K 检索具体写法。',
            ],
          },
        ],
      },
    ],
  },

  'java-to-vue': {
    id: 'java-to-vue',
    label: '后端学前端 · Vue 3 & TypeScript 工程体系',
    audience: '熟悉 Java / Spring Boot，想彻底搞懂现代前端响应式、TS 类型与 Vite 工程化',
    promise:
      '告别“前端就是写 HTML + jQuery 拼字符串”的旧印象！用你熟悉的 Java 强类型、Maven、Controller/Service 架构作参照，快速掌握 Vue 3 Composition API、Pinia 与 Vite 全链路。',
    knownLang: 'Java 17 / Spring Boot',
    targetLang: 'Vue 3 / TypeScript',
    modules: [
      {
        id: 'be-m1',
        title: '模块 1 · 心智切换：从多线程 JVM 到浏览器事件循环与 JS 怪癖',
        summary: '理解浏览器单线程如何做到不卡顿，避开 JS 弱类型隐式转换的历史暗礁。',
        lessons: [
          {
            id: 'be-1-1',
            title: '单线程 EventLoop 与现代 const / let 作用域',
            stage: 'L1',
            minutes: 7,
            goals: [
              '理解浏览器没有多线程锁，靠“单线程 + 异步微任务队列”同时处理交互与网络请求',
              '记住现代 JS 铁律：默认全写 const，需要重赋值才写 let，彻底禁用旧式 var',
            ],
            bridge: {
              known: 'JVM 多线程并发 + Java final 局部变量',
              target: 'JS 单线程事件循环 + const / let 块级作用域',
              explain:
                '你在后端担心的多线程竞态（ConcurrentModificationException）在前端同步代码里不存在；但前端一旦写死循环会直接冻死整个页面渲染！',
            },
            blocks: [
              {
                type: 'pillar',
                id: 'runtime',
                focusNote: '后端视角看前端：浏览器 UI 渲染与你的 JS 跑在同一个主线程！不需要 synchronized 锁，但绝对不能写阻塞等待（如 Thread.sleep），一切耗时操作都交给异步 Promise。',
              },
              {
                type: 'syntax',
                title: '声明变量与作用域',
                focusNote: '千万别被名字骗了：你在 Java 17 里喜欢的 var 在 JS 里是上古天坑（没有块级作用域）！写 Vue/TS 时脑子里把 const 当成 final var 首选即可。',
              },
            ],
            takeaways: [
              'Java 的 var 是强类型推断，而 JS 的旧 var 有奇葩的函数级变量提升，现代 TS/Vue 代码永远只用 const 和 let。',
            ],
          },
          {
            id: 'be-1-2',
            title: '避开 JS 历史大坑：===、null vs undefined 与 ?? 空值合并',
            stage: 'L1',
            minutes: 7,
            goals: [
              '明白为什么 JS 有两个空值（undefined 未定义 / null 显式空）且必须用 === 比较',
              '避开 || 短路把数字 0 或空串 "" 误判为假值的经典 Bug，改用 ?? 与 ?.',
            ],
            bridge: {
              known: 'Java Objects.equals(a, b) 与严格的 boolean 条件',
              target: 'TS 严格相等 ===、可选链 a?.b 与空值合并 a ?? def',
              explain:
                'JS 的 == 会做诡异的隐式类型转换（如 0 == "" 为 true！）；而 ?. 和 ?? 比 Java 的多层 Optional 链简练得多。',
            },
            blocks: [
              {
                type: 'syntax',
                title: '相等比较（== / === / equals）',
                focusNote: '好消息：在 JS/TS 里比较两个字符串相等不需要调 .equals()，直接写 a === b 就是按字符内容严格比较！坏消息：少写一个等号变成 == 会触发灾难性的隐式类型转换。',
              },
              { type: 'syntax', title: '默认值与空值兜底' },
              { type: 'syntax', title: '空值访问' },
            ],
            takeaways: [
              '前端判等永远写 === / !==；注意在 JS 中空数组 Boolean([]) 居然是 true，判断列表非空请明确写 list.length > 0！',
            ],
          },
        ],
      },
      {
        id: 'be-m2',
        title: '模块 2 · TypeScript 精髓：给动态语言装上静态类型引擎',
        summary: '搞懂最令 Java 程序员惊讶的两件事：编译后类型擦除，以及不用写 implements 的结构类型。',
        lessons: [
          {
            id: 'be-2-1',
            title: '类型擦除与结构类型（Structural Typing）',
            stage: 'L1',
            minutes: 8,
            goals: [
              '理解为什么 TS 的 interface 在浏览器运行期完全不存在（无法反射）',
              '掌握“鸭子类型”：只要 JSON 对象字段形状匹配 interface 就能直接赋值',
            ],
            bridge: {
              known: 'Java class / record（字节码保留，支持反射与 @Valid）',
              target: 'TS interface / type（仅编译期检查，打包成 JS 后擦除为零字节）',
              explain:
                'Java 是名义类型（必须写 implements）；TS 是结构类型（看形状不看户口），对拼装前端视图模型极其灵活，但也意味着不能盲信后端或用户输入在运行期的真实类型。',
            },
            blocks: [
              { type: 'magic', id: 'magic-erasure' },
              {
                type: 'pillar',
                id: 'types',
                focusNote: '后端视角看 TS：不要试图写 if (res instanceof TaskInterface)——因为打包成 JS 后 interface 被擦得一干二净！运行时判型需检查具体属性或使用 Zod Schema。',
              },
              { type: 'syntax', title: '接口与结构类型' },
            ],
            takeaways: [
              '定义对象契约优先用 export interface Task { ... }；定义联合类型或函数签名用 type。',
            ],
          },
          {
            id: 'be-2-2',
            title: '联合字面量类型、可辨识联合与类型收窄',
            stage: 'L2',
            minutes: 7,
            goals: [
              '用字符串联合类型 "LOW" | "MEDIUM" | "HIGH" 替代繁琐枚举类',
              '掌握可辨识联合（Discriminated Union）：判断 res.success 后自动收窄分支字段',
            ],
            bridge: {
              known: 'Java enum TaskPriority 与 Java 17 sealed interface',
              target: "TS 'LOW' | 'MEDIUM' | 'HIGH' 与 ApiResponse<T> 联合收窄",
              explain:
                '后端返回 JSON 字符串 "HIGH"，前端无需反序列化成枚举实例，TS 直接在编译期约束字符串只能取这三个字面量之一，零运行时开销！',
            },
            blocks: [
              { type: 'syntax', title: '联合类型与枚举' },
              { type: 'syntax', title: '联合类型 A | B ↔ sealed interface' },
            ],
            takeaways: [
              '在 TS 中尽量不要用 enum 关键字（会生成额外运行时对象），直接用字符串字面量联合类型最轻量且与 JSON 完美同构。',
            ],
          },
        ],
      },
      {
        id: 'be-m3',
        title: '模块 3 · 数据处理与异步编程：数组链、不可变展开与 async/await',
        summary: '用一等公民箭头函数丝滑操作集合，掌握对象解构展开与非阻塞 Promise 并发。',
        lessons: [
          {
            id: 'be-3-1',
            title: '无需 .stream() 的数组链式操作与不可变展开 {...obj}',
            stage: 'L1',
            minutes: 7,
            goals: [
              '对比 Java Stream，掌握 JS 数组原生 filter / map / find / some / reduce',
              '掌握对象解构 const { id, title } = task 与不可变拷贝 { ...task, done: true }',
            ],
            bridge: {
              known: 'tasks.stream().filter(...).toList() 与 Builder 拷贝',
              target: 'tasks.filter(...).map(...) 与 {...task, done: true} 展开语法',
              explain:
                '前端组件经常需要避免原地篡改入参（Props 只读），使用 [...list, newItem] 或 [...list].sort(...) 创建新引用是核心习惯。',
            },
            blocks: [
              {
                type: 'syntax',
                title: '筛选与映射',
                focusNote: '在 TS 数组上直接调 tasks.filter(...).map(...) 即可（不需要先 .stream()，末尾也不需要 .toList()），每一步直接返回新数组，天然契合 Vue 响应式替换。',
              },
              { type: 'syntax', title: '对象解构' },
              { type: 'syntax', title: '不可变更新' },
            ],
            takeaways: [
              '警惕！JS 的 arr.sort() 和 arr.reverse() 会直接原地修改原数组，排序前先浅拷贝 [...arr].sort(...)。',
            ],
          },
          {
            id: 'be-3-2',
            title: 'Promise、async/await、AbortSignal 超时与防抖',
            stage: 'L2',
            minutes: 8,
            goals: [
              '掌握 async/await 与 Promise.all 并行请求（不阻塞 UI 线程）',
              '学会前端高频交互技巧：搜索框输入防抖（Debounce）与请求超时取消',
            ],
            bridge: {
              known: 'CompletableFuture.allOf(...).join()（阻塞线程）',
              target: 'await Promise.all([fetchA(), fetchB()])（挂起协程，主线程继续渲染）',
              explain:
                'await 看起来像同步阻塞，实际上它把后续代码注册为微任务回调并立即让出主线程，用户依然能顺畅滚动页面和点击按钮。',
            },
            blocks: [
              { type: 'syntax', title: '并行等待' },
              { type: 'syntax', title: '捕获异常' },
              { type: 'syntax', title: '防抖与请求节流' },
            ],
            takeaways: [
              '所有 async 函数的返回值都会自动包装成 Promise<T>；捕获异常时 catch (err: unknown) 需先 instanceof Error 再读 message。',
            ],
          },
        ],
      },
      {
        id: 'be-m4',
        title: '模块 4 · Vue 现代工程化：从 Maven + Tomcat 到 npm + Vite',
        summary: '看懂 package.json、tsconfig、vite.config.ts 各自管什么，彻底理清开发代理与生产静态打包。',
        lessons: [
          {
            id: 'be-4-1',
            title: '前端工程目录全景：对位你的 Maven 知识体系',
            stage: 'L1',
            minutes: 7,
            goals: [
              '看懂 index.html → src/main.ts → App.vue 的启动挂载链条',
              '理解 ES Module（import / export）按文件自由导入导出，无需受限于单文件单 public 类',
            ],
            bridge: {
              known: 'pom.xml + BridgeApplication.java + src/main/java',
              target: 'package.json + index.html + src/main.ts + vite.config.ts',
              explain:
                '点击下方目录树中的任一后端文件（如 pom.xml 或 TaskService.java），即可高亮前端工程里的对等文件！',
            },
            blocks: [
              { type: 'tree' },
              { type: 'eng', id: 'eng-structure' },
              { type: 'syntax', title: '模块导入' },
            ],
            takeaways: [
              '路径中的 @/components/... 不是远程包，而是 vite.config.ts 与 tsconfig.json 里指向 src/ 的路径别名。',
            ],
          },
          {
            id: 'be-4-2',
            title: 'npm 依赖锁、Vite 按需编译与 /api 跨域代理原理',
            stage: 'L2',
            minutes: 8,
            goals: [
              '区分 dependencies 与 devDependencies，理解为什么 vue-tsc 类型检查独立于 vite 开发服',
              '彻底搞懂为什么本地联调要走 Vite server.proxy 而不是直接写 localhost:8080',
            ],
            bridge: {
              known: 'Maven compile/test scope + application.properties',
              target: 'package-lock.json + vite.config.ts proxy + .env',
              explain:
                '浏览器的同源策略会拦截 5173 端口直接调 8080 端口（报 CORS 错误）；让前端请求同源的 /api/tasks，由 Vite 开发服在服务端转发给 8080，零跨域配置！',
            },
            blocks: [
              { type: 'magic', id: 'magic-scoped' },
              { type: 'eng', id: 'eng-deps' },
              { type: 'eng', id: 'eng-lifecycle' },
              { type: 'eng', id: 'eng-config' },
            ],
            takeaways: [
              '重要提醒：npm run dev 只负责极速热更新，不报错不代表 TS 类型正确！提交代码前一定要跑 npm run typecheck。',
            ],
          },
        ],
      },
      {
        id: 'be-m5',
        title: '模块 5 · Vue 3 核心心智：响应式状态驱动视图（告别手改 DOM）',
        summary: '用“数据变化自动重绘”取代繁琐 DOM 查找，攻克 ref.value、computed、模板指令与组件通信。',
        lessons: [
          {
            id: 'be-5-1',
            title: '单文件组件（SFC）、ref.value 与模板指令语法糖',
            stage: 'L1',
            minutes: 9,
            goals: [
              '看懂 .vue 文件三段式结构：<script setup lang="ts">、<template>、<style scoped>',
              '彻底解惑：为什么 script 里读写要加 .value，而 template 里不用加？',
            ],
            bridge: {
              known: 'Java 对象 getter/setter 封装监听',
              target: 'Vue 3 ref() Proxy 响应式追踪 + :prop / @click / v-model 指令',
              explain:
                '你不再写 document.getElementById("count").innerText = n！只需声明 const count = ref(0)，修改 count.value++，所有引用它的 DOM 自动精准更新。',
            },
            blocks: [
              { type: 'magic', id: 'magic-ref' },
              { type: 'magic', id: 'magic-template' },
              { type: 'syntax', title: 'ref 与 reactive 状态' },
              {
                type: 'eng',
                id: 'eng-annotations',
                focusNote: '把前端的 <script setup>、defineProps、defineEmits、useTaskStore() 直接对位到你熟悉的 Spring Boot 3 控制器与依赖注入注解，瞬间建立全貌！',
              },
            ],
            takeaways: [
              '初学者推荐统一首选 ref() 定义状态（对象和基本类型通吃，且重新赋值整个数组 tasks.value = res 不会丢失响应性）。',
            ],
          },
          {
            id: 'be-5-2',
            title: 'computed 派生缓存、watch 副作用与生命周期钩子',
            stage: 'L2',
            minutes: 8,
            goals: [
              '掌握“能用 computed 派生就绝不用 watch 手动同步状态”的黄金法则',
              '掌握 onMounted 初次挂载拉取接口与 nextTick 等待 DOM 渲染完成',
            ],
            bridge: {
              known: 'Spring @PostConstruct 初始化回调 + 带缓存的计算方法',
              target: 'onMounted(() => fetchTasks()) + computed(() => ...)',
              explain:
                'computed 会自动记录函数内部读取了哪些 ref，只有依赖变了才重新计算；而 watch 专用于触发发请求、写 localStorage 等外部副作用。',
            },
            blocks: [
              { type: 'syntax', title: 'computed 派生计算' },
              { type: 'syntax', title: 'watch 侦听副作用' },
              { type: 'syntax', title: 'onMounted 与 nextTick' },
            ],
            takeaways: [
              'Vue 修改状态后 DOM 是异步批量更新的；若改完数据立刻要滚动或聚焦新元素，需 await nextTick()。',
            ],
          },
          {
            id: 'be-5-3',
            title: '组件化拆分：Props 单向数据流、Emits 事件与 Slot 插槽',
            stage: 'L2',
            minutes: 8,
            goals: [
              '掌握父传子 defineProps<T>()（只读！）与子通知父 defineEmits<T>()',
              '理解 <slot> 插槽如何像 Java 高阶模板一样向子组件注入自定义布局片段',
            ],
            bridge: {
              known: '方法只读入参 + 观察者事件回调接口 + 模板方法模式',
              target: 'Props Down, Events Up + Named Slots（如本项目的 DualCodeCompare）',
              explain:
                '严格遵守单向数据流：子组件绝不直接修改父组件传下来的 prop 字段，而是 emit("update", newVal) 请求父组件修改数据源。',
            },
            blocks: [
              { type: 'syntax', title: 'defineProps 与 defineEmits' },
              { type: 'syntax', title: 'Slot 插槽与作用域样式' },
            ],
            takeaways: [
              '给组件样式加上 <style scoped>，编译器会自动注入唯一属性隔离选择器，避免全局 CSS 互相覆盖。',
            ],
          },
        ],
      },
      {
        id: 'be-m6',
        title: '模块 6 · 前端架构分层：Vue Router、Pinia Store 与 API 客户端',
        summary: '走读本仓库真实前端源码，看 Vue 如何像 Spring 三层架构一样井井有条地管理路由、状态与网络。',
        lessons: [
          {
            id: 'be-6-1',
            title: '应用组装、Vue Router 视图路由与 Pinia 状态仓库',
            stage: 'L2',
            minutes: 9,
            goals: [
              '对照真实源码看懂 main.ts 插件注册与 router/index.ts 按需懒加载分包',
              '掌握 Pinia Setup Store 如何对标后端单例 @Service 集中管理 tasks、loading 与 error',
            ],
            bridge: {
              known: '@RequestMapping 控制器路由 + @Service 单例业务层',
              target: 'Vue Router 映射组件视图 + Pinia useTaskStore() 管理跨组件响应式状态',
              explain:
                '组件（View）只负责把状态渲染成界面并绑定用户点击；复杂的列表增删改、筛选分页状态全部收拢进 Pinia Store。',
            },
            blocks: [
              { type: 'pair', id: 'pair-entry' },
              { type: 'pillar', id: 'state' },
              { type: 'pair', id: 'pair-state' },
            ],
            takeaways: [
              '路由配置里 () => import("@/views/LabView.vue") 会让 Vite 自动拆成独立 JS chunk，用户访问该页时才下载。',
            ],
          },
          {
            id: 'be-6-2',
            title: '封装类型安全的 HTTP 客户端与统一异常响应处理',
            stage: 'L2',
            minutes: 8,
            goals: [
              '走读 src/api/client.ts，学会用泛型 ApiResponse<T> 接住后端统一信封',
              '掌握请求 pending 态防连点、8 秒超时控制与读取响应头 X-Request-Id',
            ],
            bridge: {
              known: '后端 GlobalExceptionHandler 封装 { success, data, error }',
              target: '前端 client.ts 统一 fetch 解包 + 提取 error.message 展示给用户',
              explain:
                '注意 fetch 的一个特性：HTTP 返回 400 / 404 / 500 时 fetch 不会抛异常！必须检查 response.ok 或解析 JSON 信封里的 success 字段。',
            },
            blocks: [
              { type: 'pillar', id: 'architecture' },
              { type: 'pair', id: 'pair-contract' },
              { type: 'pair', id: 'pair-http' },
            ],
            takeaways: [
              '所有提交按钮都应绑定 :disabled="store.pending"，防止网络慢时用户连点产生重复请求。',
            ],
          },
        ],
      },
      {
        id: 'be-m7',
        title: '模块 7 · 全栈联调、组件测试与 Nginx 生产上线',
        summary: '从浏览器模拟模式切到真实 8080 联调，掌握 Vitest 组件测试与静态包部署。',
        lessons: [
          {
            id: 'be-7-1',
            title: '动手演练：从前端发起请求直达 JPA 的全链路透视',
            stage: 'L2',
            minutes: 9,
            goals: [
              '在链路实验室操作行内编辑（PATCH）、分页切换与异常触发，观察 Pinia 状态变化',
              '学会前端视角处理 409 乐观锁冲突：提示用户刷新拿到最新 version 后重试',
            ],
            bridge: {
              known: '后端视角看 Controller 入参日志与 SQL',
              target: '前端 UI 表单触发 → Pinia Store → HTTP 报文 → 响应式视图刷新闭环',
              explain:
                '本仓库内置了遵循完全相同契约的 demoApi 浏览器模拟层，即使不启动 Java 后端也能完整演练每一类状态码。',
            },
            blocks: [
              {
                type: 'lab',
                steps: [
                  '在链路实验室点击任意任务的「编辑 (PATCH)」按钮修改标题并保存，观察 PATCH 局部更新报文与 version 递增',
                  '点击「开启分页 (Pageable)」并切换页码，观察前端状态如何与后端 PageResponse 同步',
                  '点击「409 并发冲突」，查看前端如何捕获冲突并展示排障建议',
                ],
              },
              { type: 'playbook' },
            ],
            takeaways: [
              '前后端事先对齐 DTO TS 类型、错误码（VALIDATION_ERROR / CONFLICT）和分页结构，能省掉绝大部分扯皮。',
            ],
          },
          {
            id: 'be-7-2',
            title: '前端登录态架构：路由守卫、Token 注入与 401 统一退登',
            stage: 'L3',
            minutes: 8,
            goals: [
              '掌握 Pinia 登录态 + router.beforeEach 拦截未登录页面并记录 redirect 回跳参数',
              '在 src/api/client.ts 统一注入 Authorization: Bearer 头并处理 401 自动退登与 XSS 防护',
            ],
            bridge: {
              known: 'Spring Security FilterChain + HandlerInterceptor',
              target: 'Vue Router beforeEach 导航守卫 + HTTP 客户端统一请求头',
              explain:
                '你在后端发出的 JWT 令牌，前端是如何存、如何自动挂到每个请求上、过期返回 401 时又是如何丝滑跳回登录页的？本课串起完整前端半场。',
            },
            blocks: [
              { type: 'syntax', title: 'Vue Router 导航守卫 ↔ 后端拦截器' },
              { type: 'syntax', title: 'JWT 令牌传递与无状态鉴权' },
              {
                type: 'pillar',
                id: 'security',
                focusNote: '后端写 Vue 模板切记：{{ userContent }} 会自动做 HTML 转义防 XSS；除非内容已经严格消毒，否则绝不要用 v-html 渲染用户输入的富文本！',
              },
            ],
            takeaways: [
              '跳转登录页时带上 query: { redirect: to.fullPath }，用户登录成功后直接跳回刚才想看的业务页，体验拉满。',
            ],
          },
          {
            id: 'be-7-3',
            title: 'Vitest 组件测试与 Nginx 静态包生产托管',
            stage: 'L3',
            minutes: 8,
            goals: [
              '看懂 src/__tests__/app.spec.ts 如何用 @vue/test-utils 挂载组件断言 DOM 交互',
              '掌握 npm run build 静态产物缓存机制以及 Nginx try_files + proxy_pass 部署配置',
            ],
            bridge: {
              known: 'MockMvc 集成测试 + Dockerfile 打 Fat JAR',
              target: 'Vitest + jsdom 组件测试 + npm run build 产出 dist/ 交由 Nginx 托管',
              explain:
                '前端打包完只是纯静态文件，生产服务器无需跑 Node.js；Nginx 既高速返回静态资源，又把 /api/ 反代给后端，前后端各展所长！',
            },
            blocks: [
              { type: 'pair', id: 'pair-tests' },
              { type: 'pair', id: 'pair-deploy' },
            ],
            takeaways: [
              '恭喜通关后端学前端主线！接下来可在「真实源码」自由浏览本应用自身的前端工程文件。',
            ],
          },
        ],
      },
    ],
  },
}

export function getTrack(direction: LearningDirection): Track {
  return tracks[direction]
}

export function flattenLessons(direction: LearningDirection): Array<{
  lesson: Lesson
  moduleId: string
  moduleTitle: string
  index: number
}> {
  const track = tracks[direction]
  const list: Array<{ lesson: Lesson; moduleId: string; moduleTitle: string; index: number }> = []
  let idx = 0
  for (const mod of track.modules) {
    for (const lesson of mod.lessons) {
      list.push({
        lesson,
        moduleId: mod.id,
        moduleTitle: mod.title,
        index: idx++,
      })
    }
  }
  return list
}

export function findLessonById(
  direction: LearningDirection,
  lessonId?: string,
): {
  current: Lesson
  moduleId: string
  moduleTitle: string
  isModuleLastLesson: boolean
  index: number
  total: number
  prev: Lesson | null
  next: Lesson | null
} {
  const flat = flattenLessons(direction)
  const hitIdx = lessonId ? flat.findIndex(item => item.lesson.id === lessonId) : 0
  const safeIdx = hitIdx >= 0 ? hitIdx : 0
  const entry = flat[safeIdx]
  const nextEntry = safeIdx < flat.length - 1 ? flat[safeIdx + 1] : null
  return {
    current: entry.lesson,
    moduleId: entry.moduleId,
    moduleTitle: entry.moduleTitle,
    isModuleLastLesson: !nextEntry || nextEntry.moduleId !== entry.moduleId,
    index: safeIdx,
    total: flat.length,
    prev: safeIdx > 0 ? flat[safeIdx - 1].lesson : null,
    next: nextEntry ? nextEntry.lesson : null,
  }
}
