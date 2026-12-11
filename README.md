# 双向代码课 · Vue × Spring Boot 全栈工作台

面向**想快速掌握 Java / Spring Boot 后端的前端开发者**，以及**想系统入门 Vue 3 / TypeScript 现代前端工程的后端开发者**。

全站聚焦当前**企业级主流稳定版本基线（后端 Java 17 LTS + Spring Boot 3.x / 前端 Vue 3 + TypeScript 5 + Pinia + Vite，纯本地存储零云端依赖）**，围绕同一个可运行的「任务清单」全栈工程，遵循**“从已知映射到未知（Mental Model Bridge）”**教学法：**永远将你熟悉的语言排在左侧**，按「**学 · 查 · 看 · 练**」四大心智模式组织学习与日常速查。

完整架构与交互重构说明见 [docs/REDESIGN.md](./docs/REDESIGN.md)。

## 核心工作区（学 · 查 · 看 · 练）

- **始 · 路线首页 (`/start`)**：一键选定起点身份（「前端 → 后端」或「后端 → 前端」），展示当前方向 7 大核心模块通关路线图、自动续学入口、**学习进度 JSON 导出备份/导入恢复**与跨端“黑魔法”拆解。
- **学 · 渐进课程 (`/learn/:lessonId`)**：两条独立定制的课程线（前端学后端 7 模块 17 课 / 后端学前端 7 模块 16 课）。每节课配备**跨端类比桥**、路线专属视角点拨、**内嵌在线代码试跑沙盒**、每章收官通关小测、重点收藏及键盘 `←` / `→` 翻页（按 `?` 查看全站快捷键）。
- **查 · 语法速查与契约推导 (`/cheatsheet` & `/syntax` & `/contract`)**：
  - **一行式速查表 (`/cheatsheet`)**：50 条高频场景一行对一行代码对照（含 `★ 收藏`、稳定语义 ID 联动跳转详解、URL 搜索词同步分享与「⇄ 复制双侧对照」），支持即时过滤与一键复制。
  - **详解语法卡 (`/syntax`)**：92 张稳定语义 ID 卡片（含 3 张标注「高级」的可隐藏深入主题：this 绑定、原型链、反射与动态代理；70+ 张支持**浏览器内直接修改并运行 JS/TS 代码**对照 Java 输出），配备高频 `❌/✅` 反例对比块、聚焦日常高频筛选、底部连续翻卡/一键标记掌握导航、底层设计原因（`why`）、旧进度自动迁移与随堂自测。
  - **JSON → TS / Zod & Java 17 契约推导 (`/contract`)**：粘贴任意接口 JSON，实时双向生成 TypeScript 嵌套 `interface` / **Zod 运行时校验 Schema** 与 Java 17 `record` DTO（附 `@Valid` / `@NotBlank` / `@PositiveOrZero` 校验）或 JPA `@Entity` 实体类（附 `@Id` / `@Version` / 无参构造）；支持多元素数组字段合并、同名不同结构嵌套对象自动消歧，并自动诊断金额小数转 `BigDecimal`、ISO 时间转 `Instant` 与局部 `PATCH` 包装类型陷阱。
- **看 · 工程与架构 (`/engineering` & `/compare`)**：
  - **工程化全景对照 (`/engineering`)**：10 大主流工程专题——交互式双侧目录树联动、`package.json` vs Maven Starter BOM、`npm` vs `mvn` 生命周期、Vite `.env`/代理 vs Spring Profile、构建部署、**JPA vs MyBatis-Plus 选型对照**，以及 **Spring Boot 3 核心注解 ↔ Vue 3 `<script setup>` 组合式宏速查**。
  - **八大架构体系对比 (`/compare`)**：深入拆解运行时并发模型、类型擦除 vs 字节码反射、状态与持久化、分层通信、测试与安全边界，支持底部连续专题切换与掌握标记。
- **看 · 真实源码与权威名站 (`/guide`)**：通过 Vite `?raw` 直接读取本仓库 27 个前后端真实源码文件（动态行号定位导读、长文件行数提示与一键展开全高阅读）、跨端术语词典，以及**精选权威延伸站点与版本演进专区**（集成阮一峰《ES6 入门教程》与《TypeScript 教程》、`zh.javascript.info` 现代 JS 教程、Vue 官方 2→3 迁移对比、`Component Party` 跨版本并排对比、Vue 3.0~3.5 演进里程碑表与 `Java Almanac` / `Dev.java`）。
- **练 · 实验、沙盒与测验 (`/lab` & `/playground` & `/quiz`)**：
  - **链路实验室 (`/lab`)**：可视化 6 阶段全栈请求链路与**实时过关/拦截状态灯（`✓ 通过` / `⚠ 拦截` / `未触达`）**，触发 `401`/`403`/`400`/`404`/`409` 时自动定位到拦截层源码（含 `DemoAuthFilter.java` 鉴权拦截行）；支持真实后端（8080）与浏览器模拟模式无缝切换，提供请求头展示与**一键复制等效 `curl` 命令**，亲手验证 CRUD、行内 `PATCH`、`GET /api/tasks/stats` 聚合统计与 `@Cacheable`（`X-Cache: HIT/MISS`）、枚举优先级过滤、`@Version` 乐观锁冲突，以及 **JPA N+1 vs `LEFT JOIN FETCH` 对比演练**（点击「🐢 N+1 懒加载」或「⚡ JOIN FETCH 优化」，初始 3 条主任务下分别呈现 **4 条 vs 1 条** SQL 与 `X-Sql-Count` 响应头；GitHub Pages / 浏览器模拟模式显示**推算 SQL 次数**，本地 Spring Boot 后端基于 `SqlStatementCounter` 返回单次请求**实测 SQL 次数**，点击请求历史回看报文时第 6 阶段会同步切换对应源码高亮与阶段说明），透视参数化 SQL 与 `X-Request-Id`。
  - **双端机制沙盒 (`/playground`)**：内置 10 大必做跨端陷阱互动实验（`||` vs `??`、`===` vs `Objects.equals`、`0.1+0.2` vs `BigDecimal`、`Boolean([])`、`arr.sort()` 原地篡改、EventLoop 微任务时序、`forEach` 异步不等待、`JSON.stringify` 丢 `undefined`、`Promise.all` vs `allSettled` 并发容错、`{ ...obj }` 浅拷贝串改），采用 **Web Worker 隔离执行（超时硬中断防死循环）**，实时改代码看结果并支持一键生成可运行 `Main.java`。
  - **闯关测验 (`/quiz`)**：汇总全站核心陷阱题，内置**「📕 错题本」待复习队列**（答错自动收录、下次复习一次答对自动销账），支持答错重试与题号矩阵跳转。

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

打开 `http://localhost:5173`，Vite 会将 `/api` 请求同源代理到 `127.0.0.1:8080`（即使不启动 Java 后端，也可直接在浏览器模拟模式下完整体验全部课程与链路实验）。

也可以直接用 Docker Compose 一键启动完整前后端（Nginx 同源反代 `/api` → Spring Boot）：

```bash
docker compose up --build
# 访问 http://localhost:8088
```

## 测试与构建

```bash
# 后端集成测试与打包
mvn -f backend/pom.xml test
mvn -f backend/pom.xml package

# 前端静态类型检查、Vitest 单元测试与双模式构建
npm --prefix frontend run typecheck
npm --prefix frontend run test
npm --prefix frontend run build
npm --prefix frontend run build -- --mode pages --base /vue-spring-bridge/

# 前端浏览器回归测试（Playwright Chromium，覆盖 /lab 360/390/768px 视口与六阶段源码/说明定位）
cd frontend
npm ci
npx --no-install playwright install chromium
npm run test:e2e
```

GitHub Actions CI（`.github/workflows/ci.yml`）已自动运行前端类型检查、Vitest 单元测试、Playwright Chromium 浏览器回归测试（`npm run test:e2e`）、前端构建及后端 Maven 集成测试。
