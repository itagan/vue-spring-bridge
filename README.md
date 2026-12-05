# 双向代码课 · Vue × Spring Boot

面向想学 Java 后端的前端开发者，以及想上手 Vue 的 Java 开发者。用同一个任务清单理解语法、目录结构和 HTTP 请求。

- **语法速查**提供 26 张可搜索的 JavaScript / Java 对照卡片。切换学习方向可以交换代码栏顺序。
- **工程导览**并排查看启动命令、构建产物和项目目录。可打开 19 个实际项目文件，也可以按 9 个主题对照，例如 package.json 与 pom.xml、api.js 与 TaskController.java。
- **业务链路**通过真实请求观察新增任务（201）、查询列表（200）和空标题校验（400）。每一步提供带行号的源码片段，可打开完整文件，并通过案例练习检验理解。

- **工程专题**并排对比项目结构、命名与文件位置、代码风格、编码建议和工具链，包含按业务模块组织的目录示例。主题可以直达，并链接到仓库真实文件对照。工具选型参考 [Vue 工具链](https://vuejs.org/guide/scaling-up/tooling.html) 和 [Spring Boot 代码结构](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html)。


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
