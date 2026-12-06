# 双向代码课 · Vue × Spring Boot 全栈工作台

面向想学 Java 后端的前端开发者，以及想系统掌握 Vue 3 / TypeScript 工程体系的后端开发者。围绕同一个「任务清单」全栈业务，提供**分阶段（L1 入门 / L2 进阶 / L3 实战）**与**双向视角（Vue → Java / Java → Vue）**对比学习体验。

## 核心工作区

- **起步工作台 (`/start`)**：一键选择身份与当前阶段（`L1/L2/L3`），提供「跨端黑魔法拆解」（JPA 动态代理、IoC、`boolean` vs `Boolean`、`ref.value`、模板指令、TS 类型擦除）与**分阶段能力闯关自测**。
- **技术栈对比 (`/compare`)**：按 `L1 → L2 → L3` 由浅入深拆解八大核心维度——类型系统与数据契约、架构分层与请求通信、状态管理与持久化、工程化与部署、测试策略与调试排障、运行时与并发模型、认证鉴权与安全边界、数据库性能与并发写。
- **语法速查 (`/syntax`)**：58 张可搜索卡片（含 JS/TS → Java 思维转换、底层设计原因、日常实战写法与 Vue 组件机制），支持 JavaScript / TypeScript 与 Java 17 并排对照、阶段筛选、「只看未掌握」过滤及随堂自测。
- **源码对照 (`/guide`)**：通过 Vite `?raw` 直接读取当前仓库真实源码（Vue 3 + TS + Pinia + Vue Router ↔ Spring Boot 3.5 + JPA + H2 + `@RestControllerAdvice` + `@Version`），支持核心文件关键行高亮导读、22 个文件全景浏览器、三阶段路线图、工程命令速查与 11 组术语互译词典。
- **链路实验室 (`/lab`)**：可视化 6 阶段全栈请求链路，支持真实后端与浏览器模拟模式切换、完整 CRUD 与行内 `PATCH` 编辑、触发 `400` 校验/枚举错误与 `404`、历史报文回看、双侧执行轨迹/SQL 透视以及常见联调报错排障指南。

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
npm --prefix frontend run build -- --mode pages --base /vue-spring-bridge/
```
