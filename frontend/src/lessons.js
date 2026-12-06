export const lessons = [
  ['声明变量', '设定任务数量', 'const count = 2', 'final int count = 2;', '2', 'JS 的 const 和 Java 的 final 都限制变量重新赋值，对象是否可变由对象本身决定。'],
  ['默认值', '标题缺失时显示「未命名」', 'const title = null\nconst label = title ?? "未命名"', 'String title = null;\nvar label = Objects.requireNonNullElse(title, "未命名");', '未命名', 'JS 的 ?? 同时处理 null 和 undefined。这里 Java 使用 java.util.Objects。'],
  ['集合', '创建任务标题列表', 'const titles = ["读文档", "发请求"]', 'var titles = List.of("读文档", "发请求");', '["读文档", "发请求"]', 'JS 数组可以 push，Java 的 java.util.List.of 返回不可修改的列表。'],
  ['筛选与映射', '筛选已完成任务并提取标题', 'const titles = tasks\n  .filter(task => task.done)\n  .map(task => task.title)', 'var titles = tasks.stream()\n    .filter(Task::done)\n    .map(Task::title)\n    .toList();', '["读文档"]', '假设 tasks 包含已完成的「读文档」和待完成的「发请求」。Java Stream 在终端操作 toList 时执行。'],
  ['对象与记录', '表示一条已完成任务', 'const task = { id: 1, title: "读文档", done: true }\nconst title = task.title', 'record Task(long id, String title, boolean done) {}\nvar task = new Task(1, "读文档", true);\nvar title = task.title();', '读文档', 'Java record 声明固定的组件和访问方法。JS 通过属性读取字段。'],
  ['函数与方法', '清理标题首尾空白', 'function cleanTitle(title) {\n  return title.trim()\n}\ncleanTitle(" 读文档 ")', 'static String cleanTitle(String title) {\n    return title.strip();\n}\n// 在同一个类中调用 cleanTitle(" 读文档 ")', '读文档', 'Java 的方法声明在类中并标注参数和返回类型。两种去空白操作使用的字符定义有差异。'],
  ['条件表达式', '用完成状态生成标签', 'const done = false\nconst status = done ? "已完成" : "待完成"', 'boolean done = false;\nvar status = done ? "已完成" : "待完成";', '待完成', 'Java 要求条件为布尔值，JS 还可对其他值进行隐式布尔转换。'],
  ['抛出异常', '拒绝空白标题', 'if (title.trim() === "") {\n  throw new Error("请输入任务标题")\n}', 'if (title.isBlank()) {\n    throw new IllegalArgumentException("请输入任务标题");\n}', '输入 " " 时抛出异常', '这里假设 title 是字符串。实际 API 使用 @NotBlank 校验，并返回 HTTP 400。'],
]

lessons.push(
  ['类型转换', '把表单文本转换成任务 ID', 'const id = Number("42")', 'int id = Integer.parseInt("42");', '42', 'JS 的 Number("abc") 返回 NaN，Java 的 parseInt("abc") 抛出 NumberFormatException。两者接受的数字格式也有差别。'],
  ['字符串插值', '生成任务编号文本', 'const id = 42\nconst label = \`任务 #${id}\`', 'int id = 42;\nString label = "任务 #%d".formatted(id);', '任务 #42', 'JS 用模板字符串插入表达式，Java 17 可以使用 String.formatted 与格式占位符。'],
  ['遍历列表', '逐条打印标题', 'for (const title of titles) {\n  console.log(title)\n}', 'for (String title : titles) {\n    System.out.println(title);\n}', '按顺序打印每个标题', '这里 titles 是字符串数组或 List<String>。JS 的 for...in 遍历属性名。'],
  ['键值映射', '按 ID 保存任务标题', 'const titles = new Map()\ntitles.set(1, "读文档")\nconst title = titles.get(1)', 'var titles = new HashMap<Integer, String>();\ntitles.put(1, "读文档");\nvar title = titles.get(1);', '读文档', 'Java 的泛型声明了键和值的类型。缺失键时 JS Map.get 返回 undefined，Java HashMap.get 返回 null。'],
  ['去重集合', '统计不重复的标签', 'const tags = new Set(["Vue", "Java", "Vue"])\nconst size = tags.size', 'var tags = new HashSet<>(List.of("Vue", "Java", "Vue"));\nvar size = tags.size();', '2', 'JS Set 保持插入顺序。Java HashSet 的迭代顺序没有保证。'],
  ['查找单项', '找到第一条已完成任务', 'const task = tasks.find(item => item.done)', 'var task = tasks.stream()\n    .filter(Task::done)\n    .findFirst();', '命中第一条完成任务，或返回空结果', '找不到时 JS 返回 undefined，Java 返回 Optional.empty()。可以用 orElse / orElseThrow 表达后续处理。'],
  ['求和归约', '合计任务预计分钟数', 'const total = [15, 30, 10].reduce((sum, n) => sum + n, 0)', 'int total = IntStream.of(15, 30, 10).sum();', '55', '这里 Java 使用 java.util.stream.IntStream。JS 的初始值 0 也定义了空数组的求和结果。'],
  ['通用容器类型', '保留第一项的元素类型', 'function first(items) {\n  return items[0]\n}', 'static <T> T first(List<T> items) {\n    return items.get(0);\n}', '输入 ["Vue"] 时得到 "Vue"', 'Java 通过泛型约束类型。上例约定输入有值，传空列表时 Java 会抛异常，JS 会得到 undefined。'],
  ['异步结果', '等待计算得到标题', 'async function loadTitle() {\n  return "读文档"\n}\nconst title = await loadTitle()', 'var future = CompletableFuture.completedFuture("读文档");\nvar title = future.join();', '读文档', 'JS 的 await 暂停当前异步函数。Java 的 join 可能阻塞调用线程；可以用 thenApply 注册后续计算。'],
  ['捕获异常', '在读取失败时提供提示', 'try {\n  throw new Error("读取失败")\n} catch (error) {\n  console.log(error.message)\n}', 'try {\n    throw new IllegalStateException("读取失败");\n} catch (IllegalStateException error) {\n    System.out.println(error.getMessage());\n}', '读取失败', 'Java catch 可按异常类型匹配。JS 的 catch 接收被抛出的值，业务代码通常抛 Error 对象。'],
  ['空值访问', '安全地读取任务标题', 'const label = task?.title ?? "未命名"', 'String label = task == null || task.title() == null\n    ? "未命名" : task.title();', 'task 或标题为空时得到「未命名」', '这里 Java 的 task 是 Task record。Java 也可以用 Optional 组合多步读取。'],
  ['相等比较', '判断两个标题内容相同', 'const same = firstTitle === secondTitle', 'boolean same = Objects.equals(firstTitle, secondTitle);', '按字符串内容比较', 'JS 的 === 比较原始字符串内容。Java 对象上的 == 比较引用，Objects.equals 支持空值。'],
  ['模块导入', '使用另一个文件定义的工具', 'import { cleanTitle } from "./utils/titles.js"\nconst title = cleanTitle(" 读文档 ")', 'import learn.bridge.util.Titles;\n// 在方法中使用 Titles.cleanTitle(" 读文档 ")', '读文档', 'JS 导入模块导出的绑定。Java 的 import 让当前源文件可以用类的简单名称。'],
  ['排序', '按预计耗时从小到大排序', 'const order = [...minutes].sort((a, b) => a - b)', 'var order = minutes.stream().sorted().toList();', '[10, 15, 30]', '输入为 30、10、15。JS sort 原地修改数组，所以先复制。Java 的 Stream.sorted 返回排序后的流。'],
  ['分组', '按任务完成状态分组', 'const groups = Map.groupBy(tasks, task => task.done)', 'var groups = tasks.stream().collect(Collectors.groupingBy(Task::done));', '以 true 和 false 为键的分组', 'Map.groupBy 需要支持该 API 的现代浏览器。Java 示例需要导入 java.util.stream.Collectors。'],
  ['不可变更新', '保留原任务并创建完成版本', 'const updated = { ...task, done: true }', 'var updated = new Task(task.id(), task.title(), true);', '新任务的 done 为 true', 'JS 展开是浅复制。Java record 的组件引用固定，更新时可构造新值。'],
  ['日期与时区', '读取同一时间点的 UTC 小时', 'const instant = new Date("2026-12-06T08:00:00Z")\nconst hour = instant.getUTCHours()', 'var instant = Instant.parse("2026-12-06T08:00:00Z");\nint hour = instant.atOffset(ZoneOffset.UTC).getHour();', '8', 'Java 示例需导入 java.time.Instant 和 java.time.ZoneOffset。展示给用户时应明确目标时区。'],
  ['JSON 字段缺失', '区分未提交的字段与显式 null', 'const absent = !Object.hasOwn(patch, "done")', 'boolean absent = !patch.has("done");', '输入 {} 得到 true，输入 {"done":null} 得到 false', 'Java 示例使用 Spring 项目中 Jackson 的 JsonNode。PATCH 用字段是否存在来区分保留原值和校验输入。'],
)

lessons.push(
  ['循环与提前返回', '判断是否存在未完成任务', 'function hasOpenTask(tasks) {\n  for (const task of tasks) {\n    if (!task.done) return true\n  }\n  return false\n}', 'static boolean hasOpenTask(List<Task> tasks) {\n    for (Task task : tasks) {\n        if (!task.done()) return true;\n    }\n    return false;\n}', '存在待完成任务时返回 true', '只需要判断是否存在时，可用 Array.some 或 Stream.anyMatch。空集合返回 false。'],
  ['对象解构', '读取任务标题与完成状态', 'const { title, done } = task', 'String title = task.title();\nboolean done = task.done();', '取得 title 和 done', '解构按属性名取值。Java 17 中可调用 record 的访问器。'],
  ['联合类型与枚举', '把任务状态转换为标签', 'function statusLabel(status) {\n  switch (status) {\n    case "open": return "待完成"\n    case "done": return "已完成"\n    default: throw new Error("未知状态")\n  }\n}', 'enum Status { OPEN, DONE }\n\nstatic String statusLabel(Status status) {\n    return switch (status) {\n        case OPEN -> "待完成";\n        case DONE -> "已完成";\n    };\n}', 'open / OPEN → 待完成', '字符串联合类型在编译时列出允许的值。Java enum 定义真实的运行时常量。跨 HTTP 时需要约定序列化字符串。'],
  ["外部数据校验", "检查 JSON 的 done 字段确实是布尔值", "const payload = JSON.parse('{\"done\":true}')\nconst done = payload?.done\nif (typeof done !== \"boolean\") {\n  throw new Error(\"done 必须为布尔值\")\n}", "var payload = new ObjectMapper().readTree(\"{\\\"done\\\":true}\");\nvar done = payload.path(\"done\");\nif (!done.isBoolean()) {\n    throw new IllegalArgumentException(\"done 必须为布尔值\");\n}\nboolean value = done.booleanValue();", "true；输入 \"true\" 字符串时拒绝", "Java 例子使用 Jackson，readTree 可能抛出解析异常。TypeScript 的类型断言也无法检查 JSON，外部数据须在运行时验证。"],
  ['并行等待', '并行读取两个已启动的请求的结果', 'const [tasks, labels] = await Promise.all([\n  fetchTasks(),\n  fetchLabels(),\n])', 'var tasks = fetchTasks();\nvar labels = fetchLabels();\nCompletableFuture.allOf(tasks, labels).join();\nvar taskList = tasks.join();\nvar labelList = labels.join();', '分别取得任务列表和标签列表', '假设读取函数返回 Promise 或 CompletableFuture。聚合等待不会自动取消另一个请求，Java join 可以阻塞当前线程。'],
  ['数字与精度', '用整数分计算金额', 'const unitCents = 1999\nconst totalCents = unitCents * 3\nif (!Number.isSafeInteger(totalCents)) {\n  throw new RangeError("金额超出安全整数范围")\n}', 'long unitCents = 1999L;\nlong totalCents = Math.multiplyExact(unitCents, 3L);', '5997 分', '整数分适用固定小数位的金额。JS number 只在安全整数范围内精确表示整数，Java long 也有固定范围。需要小数运算与明确舍入时，Java 可用 BigDecimal。'],
  ["类与构造器", "构造一个任务对象并生成标签", "class Task {\n  constructor(title) {\n    this.title = title\n  }\n\n  label() {\n    return this.title\n  }\n}\nconst text = new Task(\"读文档\").label()", "class Task {\n    private final String title;\n\n    Task(String title) {\n        this.title = title;\n    }\n\n    String label() {\n        return title;\n    }\n}\n// 在调用方使用 new Task(\"读文档\").label()", "读文档", "JavaScript class 的实例方法由原型共享。Java 字段与构造器签名是类定义的一部分。这里定义普通类作为示例，仓库的 Task 使用 record。"],
  ["接口与结构类型", "把任意能返回标签的对象传给函数", "function printLabel(item) {\n  console.log(item.label())\n}\n\nprintLabel({ label: () => \"读文档\" })", "interface Labeled {\n    String label();\n}\n\nstatic void printLabel(Labeled item) {\n    System.out.println(item.label());\n}\n// 在调用方使用 printLabel(() -> \"读文档\")", "打印「读文档」", "JS 在调用时查找 label 方法。TypeScript 按结构检查方法签名。Java 接口是显式类型，这里的 lambda 能用是因为 Labeled 只有一个抽象方法。"],
)

export const lessonGroups = [
  { title: '值与类型', indices: [0, 1, 4, 6, 8, 9, 18, 19, 27, 28, 32, 33] },
  { title: '集合与数据处理', indices: [2, 3, 10, 11, 12, 13, 14, 21, 22, 26] },
  { title: '函数、异步与异常', indices: [5, 7, 15, 16, 17, 20] },
  { title: '实际开发常用技巧', indices: [23, 24, 25, 29, 30, 31] },
]
