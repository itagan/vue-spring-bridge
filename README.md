# 双向代码课 · Vue × Spring Boot 全栈工作台

面向想学 Java 后端的前端开发者，以及想系统掌握 Vue 3 / TypeScript 工程体系的后端开发者。围绕同一个「任务清单」业务，提供**双向视角对比**、**真实源码对照**与**全栈请求链路实验室**。

## 核心工作区

- **技术栈深度对比**：系统拆解五大核心差异维度——运行时与并发模型、类型系统与数据契约、状态管理与持久化、架构分层与请求通信、工程化与部署，配有对比表、双栏高亮代码、踩坑提醒与随堂自测。
- **语法与类型速查**：34 张可搜索卡片，支持 JavaScript / TypeScript 与 Java 17 并排对照及自测。
- **工程与源码对照**：直接读取当前仓库的真实源码（Vue 3 + TS + Pinia + Vue Router ↔ Spring Boot 3.5 + JPA + H2 + `@RestControllerAdvice`），支持核心文件对照与 20 个文件全景浏览。
- **业务链路实验室**：可视化 6 阶段全栈请求链路（Pinia Store → API Client/Proxy → Servlet Filter → Controller `@Valid` → Service `@Transactional` → JPA/H2），支持真实请求与浏览器模拟模式一键切换，并可触发 `400` 校验失败与 `404` 异常观察统一 `ApiResponse` 信封与 `X-Request-Id` / `X-Duration-Ms`。

## 本地运行

需要 Node.js 22+、npm、JDK 17+ 和 Maven 3.6.3+。

启动后端（零外部依赖，内置 H2 内存数据库）：

```bash
mvn -f backend/pom.xml spring-boot:run
```

另开终端启动前端：

```bash
cd frontend
npm install
npm run dev
```

打开 `http://localhost:5173`，Vite 会将 `/api` 请求代理到 `127.0.0.1:8080`。

## 测试与构建

```bash
# 后端集成测试与打包
mvn -f backend/pom.xml test
mvn -f backend/pom.xml package

# 前端类型检查、Vitest 单元测试与双模式构建
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run build
npm --prefix frontend run build -- --mode pages
```
