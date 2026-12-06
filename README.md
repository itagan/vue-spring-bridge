# 双向代码课 · Vue × Spring Boot

面向想学 Java 后端的前端开发者，以及想上手 Vue 的 Java 开发者。用同一个任务清单理解语法、目录结构和 HTTP 请求。

- **从零开始**串起语言基础、工程工具链、依赖与自定义 Util，再沿新增任务读完一次前后端调用。
- **语法速查**提供 34 张可搜索的卡片。可切换 JavaScript / TypeScript 与 Java 对照，链接记住主题和语言。
- **工程导览**以 Vue 3 + Vite 与 Java 17 + Spring Boot 为主，包含 Vite / webpack 对比、Vue 2.6 / 2.7 简注，以及 13 组真实文件对照。工程专题可直达，并提供相关源码和官方参考。
- **业务链路**展示真实请求的状态与 JSON。每一步提供带行号的源码片段，练习收在案例底部。

`frontend/examples/typed-task/` 是可放入 Vue + TypeScript 工程阅读和试用的组件示例，包括带类型的 props、事件与工具函数导入。学习站自身使用 JavaScript。

## 在线体验

[打开 GitHub Pages 学习站](https://itagan.github.io/vue-spring-bridge/)。线上业务链路在浏览器中模拟 API，刷新后重置任务。运行真实 Spring Boot 接口请使用下面的本地启动方式。

## 本地运行

需要 Node.js 22.12+（22 LTS）、npm、JDK 17+ 和 Maven 3.6.3+。

在仓库根目录启动后端：

```bash
mvn -f backend/pom.xml spring-boot:run
```

另开一个终端启动前端：

```bash
cd frontend
npm ci
npm run dev
```

打开 http://localhost:5173。Vite 会将 `/api` 请求代理到本机 8080 端口。后端使用内存存储，重启后任务会恢复为初始示例。

## 第一课：新增任务

1. 打开「业务链路 → 新增任务」，输入标题，点击「发送真实请求」。
2. 在「工程导览」打开 `TaskDemo.vue`，沿 `run` → `createTask` 找到 `api.js` 中发出的 `POST /api/tasks`。
3. 在 `TaskController.java` 找到 `@PostMapping`。Spring 将 JSON 绑定到 `CreateTask`，通过 `@Valid` 校验后交给 `TaskService`。
4. Service 清理标题首尾空白，Repository 分配 ID 并保存。浏览器读取 201 响应并显示任务。
5. 切到「校验失败」，发送空标题。查看 400 响应中的 `message` 如何显示到页面。

练习：给任务增加优先级，再检查表单、请求 JSON、Java DTO、返回值和列表是否一起更新。

## 构建

```bash
mvn -f backend/pom.xml package
npm --prefix frontend run build
```

前端产物位于 `frontend/dist`，部署时需将同源的 `/api` 转发给后端。

业务链路还支持修改标题、标记完成和删除。可先查询任务 ID，再用 PATCH 更新标题或完成状态，用 DELETE 删除。同一 ID 重复删除会返回 404，成功删除的 204 响应没有正文。
