import type { CodeLanguage } from '@/types/learning'

export interface DemystifyQuestion {
  id: string
  q: string
  a: string
  lang: CodeLanguage
  code: string
}

export const feToBeQuestions: DemystifyQuestion[] = [
  {
    id: 'magic-jpa',
    q: '1. 为什么 TaskRepository 是个空接口，没有实现类却能查数据库？',
    a: 'Spring Data JPA 在应用启动时，会扫描继承 JpaRepository 的接口并动态生成代理实现类，同时把方法名（如 findByDoneOrderByIdAsc）自动翻译为 SQL。前端无需手写 DAO，后端也只需声明接口签名。',
    lang: 'java',
    code: `public interface TaskRepository extends JpaRepository<TaskEntity, Long> {
    // 无需写实现类！Spring 启动时自动生成代理并解析方法名生成 SQL
    List<TaskEntity> findByDoneOrderByIdAsc(boolean done);
}`,
  },
  {
    id: 'magic-ioc',
    q: '2. 为什么 @Service 和 @RestController 不用自己 new 就能直接用？',
    a: '这叫 IoC（控制反转）与 DI（依赖注入）。Spring 启动时自动把标有 @Service / @Repository / @RestController 的类实例化为单例 Bean 放进容器，看到构造器需要 TaskService，就自动传进去——类似前端用 Pinia useTaskStore() 获取全局唯一实例。',
    lang: 'java',
    code: `@RestController
public class TaskController {
    private final TaskService service;
    // Spring 自动从容器找到 TaskService 单例注入，无需手动 new TaskService(...)
    public TaskController(TaskService service) { this.service = service; }
}`,
  },
  {
    id: 'magic-boolean',
    q: '3. 为什么 DTO 里有的写 boolean，有的写 Boolean（首字母大写）？',
    a: 'JS 只有一种 boolean；Java 的基本类型 boolean 不能为 null（默认 false），而包装类型 Boolean 可以为 null。在 PATCH 部分更新接口（UpdateTaskRequest）中，用 Boolean done 才能区分“前端没传 done（null，保留原值）”和“前端传了 done: false”。',
    lang: 'java',
    code: `public record UpdateTaskRequest(
    String title,    // 未传则为 null（不改标题）
    Boolean done,    // 用包装类 Boolean 允许为 null；若用 boolean 则默认变 false！
    TaskPriority priority,
    Long version
) {}`,
  },
  {
    id: 'magic-record',
    q: '4. Java 里的 record 和 Task::done 是什么语法？',
    a: 'record 是 Java 17 的不可变数据类（自动生成构造器、getter、equals、toString），最适合做 HTTP DTO；Task::done 是方法引用，等价于 JS 的 task => task.done。',
    lang: 'java',
    code: `public record TaskResponse(long id, String title, boolean done) {}
// Task::done 等价于 task -> task.done()
var doneTitles = tasks.stream().filter(Task::done).map(Task::title).toList();`,
  },
  {
    id: 'magic-autoconfig',
    q: '5. Spring Boot 自动装配（Starter）到底在启动时做了什么？',
    a: '当 pom.xml 引入 spring-boot-starter-web 与 data-jpa 后，@SpringBootApplication 会根据类路径下的 JAR 与 application.properties 自动创建 Tomcat、Jackson、Hibernate 与 Hikari 连接池，省去传统 Java XML 繁琐配置——类似 Vite 插件零配置支持 Vue SFC。',
    lang: 'java',
    code: `@SpringBootApplication // = @Configuration + @EnableAutoConfiguration + @ComponentScan
public class BridgeApplication {
    public static void main(String[] args) {
        SpringApplication.run(BridgeApplication.class, args);
    }
}`,
  },
]

export const beToFeQuestions: DemystifyQuestion[] = [
  {
    id: 'magic-ref',
    q: '1. 为什么 TS 代码里要写 tasks.value，而 <template> 里直接写 tasks？',
    a: 'JavaScript 的原始值（string/number/boolean）和数组引用不能被拦截监听，Vue 3 用 ref() 把它们包成 { value: ... } 对象。在 <script> 中读写必须通过 .value 触发 Proxy 响应式追踪；而在 <template> 模板中 Vue 会自动帮你解包，省略 .value。',
    lang: 'typescript',
    code: `const count = ref(0)
function inc() { count.value++ } // script 里必须写 .value
// <template> 里直接写 {{ count }}，无需 {{ count.value }}`,
  },
  {
    id: 'magic-template',
    q: '2. 模板里的 :disabled、@submit.prevent、v-model 是什么？',
    a: '它们不是原生 HTML，而是 Vue 编译器指令：冒号 :attr="expr" 是动态属性绑定；@event.prevent 是事件监听并自动调用 e.preventDefault()；v-model 是 :value + @input 的双向绑定语法糖。',
    lang: 'xml',
    code: `<form @submit.prevent="handleCreate">
  <input v-model="newTitle" :disabled="store.pending" />
  <button type="submit" :disabled="store.pending">新增</button>
</form>`,
  },
  {
    id: 'magic-erasure',
    q: '3. 为什么 TypeScript 写了 interface，浏览器运行时却读取不到？',
    a: '与 Java 的 class/reflection 不同，TypeScript 的类型只存在于开发和编译阶段（vue-tsc 检查），打包为 JS 后会被完全擦除。所以来自后端的 JSON 仍需做运行时校验，不能指望 TS interface 自动拦截非法数据。',
    lang: 'typescript',
    code: `export interface Task { id: number; title: string; done: boolean }
// 编译成 JS 后 interface Task 彻底消失，运行时只剩普通 JS 对象`,
  },
  {
    id: 'magic-scoped',
    q: '4. <style scoped> 和 package.json 的 dependencies / devDependencies 有何区别？',
    a: '<style scoped> 会给当前组件的 DOM 和 CSS 选择器自动加上唯一 data-v-xxx 属性，防止样式污染其他页面（类似 Java 的包作用域封装）。package.json 中 dependencies 会打包进最终产物（如 vue、pinia），devDependencies 只在开发/构建/测试时使用（如 vite、vitest、typescript）。',
    lang: 'json',
    code: `{
  "dependencies": { "vue": "^3.5.13", "pinia": "^3.0.1" },
  "devDependencies": { "typescript": "^5.8.2", "vitest": "^3.0.8" }
}`,
  },
]
