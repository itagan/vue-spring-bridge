# 双向代码课 · Vue × Spring Boot 全栈工作台

面向**想快速掌握 Java / Spring Boot 后端的前端开发者**，以及**想系统入门 Vue 3 / TypeScript 现代前端工程的后端开发者**。

全站围绕同一个可运行的「任务清单」全栈工程，遵循**“从已知映射到未知（Mental Model Bridge）”**教学法：**永远将你熟悉的语言排在左侧**，按「**学 · 查 · 看 · 练**」四大心智模式组织学习与日常速查。

完整架构与交互重构说明见 [docs/REDESIGN.md](./docs/REDESIGN.md)。

## 核心工作区（学 · 查 · 看 · 练）

- **始 · 路线首页 (`/start`)**：一键选定起点身份（「前端 → 后端」或「后端 → 前端」），展示当前方向 7 大核心模块通关路线图、自动续学入口与跨端“黑魔法”拆解。
- **学 · 渐进课程 (`/learn/:lessonId`)**：两条独立定制的课程线（前端学后端 7 模块 17 课 / 后端学前端 7 模块 16 课）。每节课配备**跨端类比桥（你已熟悉的 X ⇄ 这里对应的 Y）**、路线专属视角点拨、真实代码/源码块、**每章收官通关小测**及键盘 `←` / `→` 翻页。
- **查 · 语法速查 (`/cheatsheet` & `/syntax`)**：
  - **一行式速查表 (`/cheatsheet`)**：37 条高频场景一行对一行代码对照（含 URL 搜索词同步分享与「⇄ 复制双侧对照」），支持即时过滤与一键复制。
  - **详解语法卡 (`/syntax`)**：60 张稳定语义 ID 卡片（含 JWT 无状态鉴权、路由守卫与底层设计原因 `why`），支持旧进度自动迁移、`JS / TS` 切换与随堂自测。
- **看 · 工程与架构 (`/engineering` & `/compare`)**：
  - **工程化全景对照 (`/engineering`)**：交互式双侧工程目录树联动（点击 `pom.xml` 或 `TaskController.java` 自动高亮前端对等文件）、`package.json` vs Maven Starter BOM、`npm` vs `mvn` 生命周期、Vite `.env`/代理 vs Spring Profile、构建部署与全栈生态对位地图。
  - **八大架构体系对比 (`/compare`)**：深入拆解运行时并发模型、类型擦除 vs 字节码反射、状态与持久化、分层通信、测试与安全边界。
- **看 · 真实源码 (`/guide`)**：通过 Vite `?raw` 直接读取本仓库 24 个前后端真实源码文件，支持动态行号定位导读与跨端术语词典。
- **练 · 实验与测验 (`/lab` & `/quiz`)**：
  - **链路实验室 (`/lab`)**：可视化 6 阶段全栈请求链路，支持真实后端（8080）与浏览器模拟模式无缝切换，亲手触发 CRUD、`PATCH` 局部更新、`400` 校验/枚举拦截、`404` 与 `409` `@Version` 乐观锁冲突，透视参数化 SQL 与 `X-Request-Id`。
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
```
