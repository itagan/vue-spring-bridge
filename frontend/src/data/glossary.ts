import type { ContentStage } from '@/types/learning'

export interface GlossaryItem {
  id: string
  stage: ContentStage
  frontendTerm: string
  backendTerm: string
  category: '架构与分层' | '数据与持久化' | '工程与构建' | '网络与安全'
  explanation: string
}

export const glossaryItems: GlossaryItem[] = [
  {
    id: 'g-dto',
    stage: 'L1',
    frontendTerm: 'TypeScript Interface / Type',
    backendTerm: 'DTO (Data Transfer Object) / Java Record',
    category: '数据与持久化',
    explanation: '两者都用于描述跨网络传输的 JSON 数据结构。TS 只在编译期检查，Java Record 在运行期也存在并可配合 @Valid 校验。',
  },
  {
    id: 'g-proxy',
    stage: 'L1',
    frontendTerm: 'Vite server.proxy (/api)',
    backendTerm: 'CORS (Cross-Origin Resource Sharing)',
    category: '网络与安全',
    explanation: '开发期前端通过 Vite 代理把 /api 请求同源转发到 8080；若直接跨端口请求则需后端配置 CORS 允许来源。',
  },
  {
    id: 'g-pkg',
    stage: 'L1',
    frontendTerm: 'package.json + npm',
    backendTerm: 'pom.xml + Maven',
    category: '工程与构建',
    explanation: '都是依赖声明与构建管理清单。npm 用 package-lock.json 锁定树，Maven 用 spring-boot-starter-parent BOM 统一版本。',
  },
  {
    id: 'g-di',
    stage: 'L2',
    frontendTerm: 'Pinia Store / provide-inject',
    backendTerm: 'IoC 容器 + 构造器依赖注入 (DI)',
    category: '架构与分层',
    explanation: 'Spring 启动时自动创建 @Service / @Repository 单例并注入构造器；前端通过 Pinia 或 provide/inject 跨组件共享实例。',
  },
  {
    id: 'g-interceptor',
    stage: 'L2',
    frontendTerm: 'Fetch 封装 / Axios 拦截器',
    backendTerm: 'Servlet Filter / HandlerInterceptor / @RestControllerAdvice',
    category: '架构与分层',
    explanation: '请求和响应的统一出入口：前端统一加 Header、解包错误；后端 Filter 追踪耗时，Advice 统一把异常转为 JSON。',
  },
  {
    id: 'g-validation',
    stage: 'L2',
    frontendTerm: '表单校验 / Zod Schema',
    backendTerm: 'Bean Validation (@Valid / @NotBlank / @Size)',
    category: '数据与持久化',
    explanation: '前端校验提升交互体验，后端 @Valid 守住数据安全底线，防止绕过页面的非法请求写入数据库。',
  },
  {
    id: 'g-entity',
    stage: 'L2',
    frontendTerm: '前端视图 Model / Reactive State',
    backendTerm: 'JPA @Entity + Repository',
    category: '数据与持久化',
    explanation: '@Entity 直接映射数据库表结构与字段约束，通过 JpaRepository 生成 SQL；通常需转换为 DTO 再返回给前端。',
  },
  {
    id: 'g-build',
    stage: 'L2',
    frontendTerm: 'vite build → dist/ 静态资源',
    backendTerm: 'mvn package → 可执行 Fat JAR',
    category: '工程与构建',
    explanation: '前端打包为 HTML/JS/CSS 交由 CDN/Nginx 托管；后端打包为内嵌 Tomcat 的 JAR，作为常驻 JVM 进程运行。',
  },
  {
    id: 'g-guard',
    stage: 'L3',
    frontendTerm: 'Vue Router beforeEach 导航守卫',
    backendTerm: 'Spring Security SecurityFilterChain',
    category: '网络与安全',
    explanation: '前端守卫控制无权限时跳转登录页；后端过滤器链在接口层真正拦截未认证或越权请求（返回 401/403）。',
  },
  {
    id: 'g-tx',
    stage: 'L3',
    frontendTerm: '乐观更新 + 失败回滚 UI 状态',
    backendTerm: '@Transactional 数据库事务 + @Version 乐观锁',
    category: '数据与持久化',
    explanation: '后端用事务保证多步写操作要么全成功要么全回滚，用 @Version 防止多用户并发修改同一行数据时静默覆盖。',
  },
  {
    id: 'g-async',
    stage: 'L3',
    frontendTerm: 'EventLoop + Promise.all',
    backendTerm: 'Servlet 线程池 + CompletableFuture / 虚拟线程',
    category: '架构与分层',
    explanation: 'JS 单线程靠事件循环非阻塞并发；Java 靠多线程并行处理请求，需注意共享单例的无状态化与线程池阻塞问题。',
  },
]
