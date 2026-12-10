import type { FilePair, PipelineStage, ProjectFileItem } from '@/types/learning'

import feMain from '@/main.ts?raw'
import feRouter from '@/router/index.ts?raw'
import feTaskStore from '@/stores/useTaskStore.ts?raw'
import feApiClient from '@/api/client.ts?raw'
import feTaskTypes from '@/types/task.ts?raw'
import feTitles from '@/utils/titles.ts?raw'
import fePackageJson from '../../package.json?raw'
import feViteConfig from '../../vite.config.ts?raw'
import feTsConfig from '../../tsconfig.json?raw'
import feTest from '@/__tests__/app.spec.ts?raw'
import feTrace from '@/utils/executionTrace.ts?raw'
import feNginx from '../../../deploy/nginx.conf?raw'

import bePom from '../../../backend/pom.xml?raw'
import beProps from '../../../backend/src/main/resources/application.properties?raw'
import beApp from '../../../backend/src/main/java/learn/bridge/BridgeApplication.java?raw'
import beApiResponse from '../../../backend/src/main/java/learn/bridge/common/ApiResponse.java?raw'
import bePageResponse from '../../../backend/src/main/java/learn/bridge/common/PageResponse.java?raw'
import beAdvice from '../../../backend/src/main/java/learn/bridge/common/GlobalExceptionHandler.java?raw'
import beFilter from '../../../backend/src/main/java/learn/bridge/common/RequestTraceFilter.java?raw'
import beAuthFilter from '../../../backend/src/main/java/learn/bridge/common/DemoAuthFilter.java?raw'
import beEntity from '../../../backend/src/main/java/learn/bridge/task/TaskEntity.java?raw'
import beSubtaskEntity from '../../../backend/src/main/java/learn/bridge/task/TaskSubtaskEntity.java?raw'
import beDto from '../../../backend/src/main/java/learn/bridge/task/TaskDto.java?raw'
import beRepo from '../../../backend/src/main/java/learn/bridge/task/TaskRepository.java?raw'
import beService from '../../../backend/src/main/java/learn/bridge/task/TaskService.java?raw'
import beController from '../../../backend/src/main/java/learn/bridge/task/TaskController.java?raw'
import beTest from '../../../backend/src/test/java/learn/bridge/task/TaskControllerTest.java?raw'
import beDockerfile from '../../../backend/Dockerfile?raw'

export const projectFiles: ProjectFileItem[] = [
  {
    id: 'fe-main',
    side: 'vue',
    path: 'frontend/src/main.ts',
    role: '应用入口：挂载 Vue、Pinia 与 Vue Router',
    language: 'typescript',
    source: feMain,
  },
  {
    id: 'fe-router',
    side: 'vue',
    path: 'frontend/src/router/index.ts',
    role: '前端路由配置（Hash 模式 + 懒加载视图）',
    language: 'typescript',
    source: feRouter,
  },
  {
    id: 'fe-store',
    side: 'vue',
    path: 'frontend/src/stores/useTaskStore.ts',
    role: 'Pinia 任务状态仓库：维护列表、筛选与请求追踪',
    language: 'typescript',
    source: feTaskStore,
  },
  {
    id: 'fe-client',
    side: 'vue',
    path: 'frontend/src/api/client.ts',
    role: 'HTTP 客户端：统一 fetch、Trace Header 解析与模拟切换',
    language: 'typescript',
    source: feApiClient,
  },
  {
    id: 'fe-types',
    side: 'vue',
    path: 'frontend/src/types/task.ts',
    role: 'TypeScript 数据契约：与后端 DTO / ApiResponse 对齐',
    language: 'typescript',
    source: feTaskTypes,
  },
  {
    id: 'fe-titles',
    side: 'vue',
    path: 'frontend/src/utils/titles.ts',
    role: '纯函数工具模块：清理任务标题空白',
    language: 'typescript',
    source: feTitles,
  },
  {
    id: 'fe-pkg',
    side: 'vue',
    path: 'frontend/package.json',
    role: 'npm 依赖声明与构建/测试脚本',
    language: 'json',
    source: fePackageJson,
  },
  {
    id: 'fe-vite',
    side: 'vue',
    path: 'frontend/vite.config.ts',
    role: 'Vite 构建与 /api 开发代理配置',
    language: 'typescript',
    source: feViteConfig,
  },
  {
    id: 'fe-tsconfig',
    side: 'vue',
    path: 'frontend/tsconfig.json',
    role: 'TypeScript 严格编译选项',
    language: 'json',
    source: feTsConfig,
  },
  {
    id: 'be-app',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/BridgeApplication.java',
    role: 'Spring Boot 启动入口与组件扫描根包',
    language: 'java',
    source: beApp,
  },
  {
    id: 'be-controller',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskController.java',
    role: 'REST 控制器：路由映射、@Valid 入参校验与状态码',
    language: 'java',
    source: beController,
  },
  {
    id: 'be-service',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskService.java',
    role: '业务服务层：@Transactional 事务边界与 DTO 转换',
    language: 'java',
    source: beService,
  },
  {
    id: 'be-repo',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskRepository.java',
    role: 'Spring Data JPA 数据访问接口',
    language: 'java',
    source: beRepo,
  },
  {
    id: 'be-entity',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskEntity.java',
    role: 'JPA 数据库实体：映射到 H2 tasks 表（含 @OneToMany 懒加载子任务）',
    language: 'java',
    source: beEntity,
  },
  {
    id: 'be-subtask-entity',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskSubtaskEntity.java',
    role: 'JPA 子任务实体：与 TaskEntity 构成 @ManyToOne 关联以演练 N+1 与 JOIN FETCH',
    language: 'java',
    source: beSubtaskEntity,
  },
  {
    id: 'be-dto',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/task/TaskDto.java',
    role: '不可变 Java Record DTO 与 Bean Validation 注解',
    language: 'java',
    source: beDto,
  },
  {
    id: 'be-advice',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/common/GlobalExceptionHandler.java',
    role: '@RestControllerAdvice 全局异常处理（400 / 404 统一信封）',
    language: 'java',
    source: beAdvice,
  },
  {
    id: 'be-filter',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/common/RequestTraceFilter.java',
    role: 'Servlet Filter：注入 X-Request-Id 与 X-Duration-Ms',
    language: 'java',
    source: beFilter,
  },
  {
    id: 'be-auth-filter',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/common/DemoAuthFilter.java',
    role: 'Servlet Filter：Bearer Token 认证与角色鉴权（401 / 403 短路拦截）',
    language: 'java',
    source: beAuthFilter,
  },
  {
    id: 'be-response',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/common/ApiResponse.java',
    role: '后端统一响应信封 Record',
    language: 'java',
    source: beApiResponse,
  },
  {
    id: 'be-pom',
    side: 'spring',
    path: 'backend/pom.xml',
    role: 'Maven 依赖与 Spring Boot Starter 配置',
    language: 'xml',
    source: bePom,
  },
  {
    id: 'be-props',
    side: 'spring',
    path: 'backend/src/main/resources/application.properties',
    role: 'H2 内存数据库与 JPA 运行配置',
    language: 'bash',
    source: beProps,
  },
  {
    id: 'fe-test',
    side: 'vue',
    path: 'frontend/src/__tests__/app.spec.ts',
    role: 'Vitest 单元测试：验证 demoApi 契约、Pinia Store 与组件渲染',
    language: 'typescript',
    source: feTest,
  },
  {
    id: 'be-test',
    side: 'spring',
    path: 'backend/src/test/java/learn/bridge/task/TaskControllerTest.java',
    role: 'Spring Boot MockMvc 集成测试：验证 CRUD、400 校验与 404 异常',
    language: 'java',
    source: beTest,
  },
  {
    id: 'fe-trace',
    side: 'vue',
    path: 'frontend/src/utils/executionTrace.ts',
    role: '执行轨迹推导器：把 HTTP 交换映射为前后端步骤与等价 SQL',
    language: 'typescript',
    source: feTrace,
  },
  {
    id: 'fe-nginx',
    side: 'vue',
    path: 'deploy/nginx.conf',
    role: '生产环境 Nginx 配置：托管 dist/ 静态文件并反向代理 /api 至 8080',
    language: 'bash',
    source: feNginx,
  },
  {
    id: 'be-page-response',
    side: 'spring',
    path: 'backend/src/main/java/learn/bridge/common/PageResponse.java',
    role: '显式分页 DTO：封装 Spring Data Page<T>',
    language: 'java',
    source: bePageResponse,
  },
  {
    id: 'be-docker',
    side: 'spring',
    path: 'backend/Dockerfile',
    role: '多阶段 Docker 构建：Maven 编译打包 Fat JAR 并运行在 JRE 17 Alpine',
    language: 'bash',
    source: beDockerfile,
  },
]

export const filePairs: FilePair[] = [
  {
    id: 'pair-entry',
    title: '应用启动与容器初始化',
    summary: '对比前端 createApp + Pinia + Router 挂载与后端 SpringApplication.run 启动嵌入式 Tomcat 与 IoC 容器。',
    vueFileId: 'fe-main',
    springFileId: 'be-app',
    vueHint: '后端同学看这里：app.use(...) 就是把 Pinia 状态库和 Router 插件注册到 Vue 应用实例上，对应 Spring 的自动装配。',
    springHint: '前端同学看这里：@SpringBootApplication 放在 learn.bridge 根包，Spring 会自动扫描所有子包里的组件并启动 8080 端口。',
    vueFocusMarker: 'createPinia()',
    springFocusMarker: '@SpringBootApplication',
  },
  {
    id: 'pair-contract',
    title: '前后端数据契约（TS Interface ↔ Java Record）',
    summary: '前端用 TypeScript interface 描述类型（编译期检查），后端用 Java Record + @NotBlank/@Size（运行时校验）。',
    vueFileId: 'fe-types',
    springFileId: 'be-dto',
    vueHint: '后端同学看这里：interface 只在编译期检查 JSON 形状，TaskPriority 联合类型相当于 Java 的枚举。',
    springHint: '前端同学看这里：record 是不可变数据类；注意 UpdateTaskRequest 用 Boolean（允许 null）来区分“未传”与 false。',
    vueFocusMarker: 'export interface Task',
    springFocusMarker: 'record UpdateTaskRequest',
  },
  {
    id: 'pair-http',
    title: '请求封装与统一异常/响应',
    summary: '前端 api/client.ts 统一发送请求与解析信封，后端 RequestTraceFilter + @RestControllerAdvice 统一拦截与返回。',
    vueFileId: 'fe-client',
    springFileId: 'be-advice',
    vueHint: '后端同学看这里：sendLiveRequest 统一封装了 fetch、8 秒超时控制和 X-Request-Id 读取。',
    springHint: '前端同学看这里：@RestControllerAdvice 相当于全局 try/catch 拦截器，把校验失败、404 或 409 冲突统一转成 ApiResponse JSON。',
    vueFocusMarker: 'AbortSignal.timeout',
    springFocusMarker: '@RestControllerAdvice',
  },
  {
    id: 'pair-state',
    title: '状态管理（Pinia Store ↔ Service + JPA）',
    summary: '前端 Pinia 管理会话内的响应式列表与筛选，后端 @Service + @Transactional 管理数据库持久化状态。',
    vueFileId: 'fe-store',
    springFileId: 'be-service',
    vueHint: '后端同学看这里：ref() 定义响应式状态，computed() 派生过滤列表，读取和赋值都要带 .value。',
    springHint: '前端同学看这里：@Transactional 保证方法内数据库操作要么全成功要么全回滚，最后把 Entity 转为 DTO 返回。',
    vueFocusMarker: 'filteredTasks',
    springFocusMarker: 'public TaskResponse update',
  },
  {
    id: 'pair-build',
    title: '依赖管理与构建配置（package.json ↔ pom.xml）',
    summary: '对比 npm 依赖与 Vite 代理配置 vs Maven Starter BOM 与 H2/JPA 配置。',
    vueFileId: 'fe-pkg',
    springFileId: 'be-pom',
    vueHint: '后端同学看这里：dependencies 是运行时依赖，devDependencies 仅用于编译、类型检查与测试。',
    springHint: '前端同学看这里：spring-boot-starter-* 相当于“官方全家桶”，继承 parent POM 后无需手写每个库的版本号。',
    vueFocusMarker: '"dependencies"',
    springFocusMarker: 'spring-boot-starter-data-jpa',
  },
  {
    id: 'pair-tests',
    title: '自动化测试（Vitest ↔ MockMvc）',
    summary: '对比前端 Vitest + @vue/test-utils 组件/Store 测试与后端 @SpringBootTest + MockMvc 全链路集成测试。',
    vueFileId: 'fe-test',
    springFileId: 'be-test',
    vueHint: '后端同学看这里：mount() 在 jsdom 模拟浏览器环境中渲染 Vue 组件并断言 DOM 文本与事件。',
    springHint: '前端同学看这里：mockMvc.perform(post(...)) 不启动真实端口即可完整走完校验、事务与 H2 数据库。',
    vueFocusMarker: 'orders DualCodeCompare',
    springFocusMarker: 'staleVersionReturns409Conflict',
  },
  {
    id: 'pair-deploy',
    title: '生产部署（Nginx 反向代理 ↔ Dockerfile）',
    summary: '对比前端生产静态托管与 /api 反向代理配置 vs 后端多阶段 Maven + JRE 17 容器化构建。',
    vueFileId: 'fe-nginx',
    springFileId: 'be-docker',
    vueHint: '后端同学看这里：生产环境没有 Vite 开发服务器，需要 Nginx try_files 配合 proxy_pass /api/ 避免跨域。',
    springHint: '前端同学看这里：多阶段构建先用 Maven JDK 镜像打 JAR，再复制到轻量 JRE 镜像运行，大幅减小体积。',
    vueFocusMarker: 'proxy_pass',
    springFocusMarker: 'FROM eclipse-temurin',
  },
]

export const pipelineStages: PipelineStage[] = [
  {
    id: 'stage-store',
    layer: 'pinia',
    label: 'Pinia Store',
    tech: 'useTaskStore.ts',
    summary: '组件触发 createTask / fetchTasks 等 Action，统一管理 loading、error 与任务列表状态。',
    fileId: 'fe-store',
    focusMarker: 'async function createTask',
  },
  {
    id: 'stage-http',
    layer: 'http',
    label: 'API Client & Proxy',
    tech: 'client.ts → Vite',
    summary: 'fetch 发送 JSON 至 /api/tasks，开发期由 Vite Proxy 转发到 127.0.0.1:8080 避免跨域。',
    fileId: 'fe-client',
    focusMarker: 'async function sendLiveRequest',
  },
  {
    id: 'stage-filter',
    layer: 'filter',
    label: 'Servlet Filter',
    tech: 'RequestTraceFilter',
    summary: '请求进入 Spring MVC 前先经过 Filter，生成 X-Request-Id 并在结束后写入 X-Duration-Ms。',
    fileId: 'be-filter',
    focusMarker: 'X-Request-Id',
  },
  {
    id: 'stage-controller',
    layer: 'controller',
    label: 'Controller & @Valid',
    tech: 'TaskController',
    summary: 'Jackson 将 JSON 反序列化为 CreateTaskRequest，@Valid 触发校验；失败由 @RestControllerAdvice 返回 400。',
    fileId: 'be-controller',
    focusMarker: '@PostMapping',
  },
  {
    id: 'stage-service',
    layer: 'service',
    label: 'Service 事务层',
    tech: '@Transactional',
    summary: 'TaskService 清理标题空白、开启数据库事务，校验 @Version 乐观锁并把 Entity 转换为 TaskResponse。',
    fileId: 'be-service',
    focusMarker: 'ObjectOptimisticLockingFailureException',
  },
  {
    id: 'stage-jpa',
    layer: 'jpa',
    label: 'JPA & H2 DB',
    tech: 'TaskRepository',
    summary: 'Spring Data JPA 自动生成 SQL 持久化到 H2 内存数据库，返回带自增 ID 与版本号的实体。',
    fileId: 'be-repo',
    focusMarker: 'interface TaskRepository',
  },
]

export function findProjectFile(id: string): ProjectFileItem {
  return projectFiles.find(f => f.id === id) ?? projectFiles[0]
}

export function findLineNumber(source: string, marker?: string): number {
  if (!marker) return 0
  const idx = source.split('\n').findIndex(line => line.includes(marker))
  return idx === -1 ? 0 : idx + 1
}
