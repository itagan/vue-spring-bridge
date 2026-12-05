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
)

export const lessonGroups = [
  { title: '值与类型', indices: [0, 1, 4, 6, 8, 9, 18, 19] },
  { title: '集合与数据处理', indices: [2, 3, 10, 11, 12, 13, 14] },
  { title: '函数、异步与异常', indices: [5, 7, 15, 16, 17] },
]
