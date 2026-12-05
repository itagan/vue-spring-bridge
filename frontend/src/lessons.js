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
