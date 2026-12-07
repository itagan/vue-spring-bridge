export interface PlaygroundExperiment {
  id: string
  title: string
  badge: string
  question: string
  jsCode: string
  javaCode: string
  javaExpectedOutput: string
  insight: string
}

export const playgroundExperiments: PlaygroundExperiment[] = [
  {
    id: 'exp-nullish',
    title: '1. 假值陷阱：|| 吞掉数字 0 vs ?? 空值合并',
    badge: '高频 Bug',
    question: '当分页页码 page = 0 或数量 count = 0 时，用 || 设默认值会发生什么？试着把 0 改成 null 再运行对比！',
    jsCode: `const count = 0

const wrongWithOr = count || 10   // 糟了！0 在 JS 是 falsy 假值
const safeWithNullish = count ?? 10 // 仅 null / undefined 才兜底

console.log("count || 10 =>", wrongWithOr)
console.log("count ?? 10 =>", safeWithNullish)`,
    javaCode: `Integer count = 0;

// Java 没有隐式假值转换，只针对 null 做兜底，0 永远不会被误吞：
int safe = Objects.requireNonNullElse(count, 10);
System.out.println("Java requireNonNullElse => " + safe);`,
    javaExpectedOutput: 'Java requireNonNullElse => 0',
    insight:
      'JS 有 6 个假值（false, 0, "", null, undefined, NaN），写分页 page || 1 或金额 amount || 100 会把合法的 0 篡改掉；请一律用 ??。而 Java 只认 null，编译期直接禁止对 int 用逻辑或。',
  },
  {
    id: 'exp-string-eq',
    title: '2. 字符串判等：JS === 比内容 vs Java == 比内存地址',
    badge: '头号大坑',
    question: '在 JS 里动态拼接的字符串用 === 相等；为什么同样逻辑搬到 Java 用 == 却返回 false？',
    jsCode: `const a = "HIGH"
const b = ["HI", "GH"].join("") // 运行期动态拼接的新字符串

console.log("JS a === b =>", a === b) // JS 字符串是原始值，=== 永远比字符内容`,
    javaCode: `String a = "HIGH";
String b = new String("HIGH"); // 模拟从网络 JSON 反序列化出的新堆对象

System.out.println("Java a == b             => " + (a == b));
System.out.println("Java Objects.equals     => " + Objects.equals(a, b));`,
    javaExpectedOutput: `Java a == b             => false\nJava Objects.equals     => true`,
    insight:
      '前端转 Java 第一铁律：String 和包装类（Integer > 127、Long）在 Java 中都是对象引用，== 比较的是内存地址！比较业务值相等永远写 Objects.equals(a, b)。',
  },
  {
    id: 'exp-float-decimal',
    title: '3. 金额精度灾难：0.1 + 0.2 !== 0.3',
    badge: '金融必考',
    question: '为什么前后端用二进制浮点数算钱都会丢分？试着修改下方价格观察 Math.round 整数分方案与 BigDecimal！',
    jsCode: `const rawSum = 0.1 + 0.2
console.log("0.1 + 0.2 直接相加 =>", rawSum)
console.log("等于 0.3 吗？      =>", rawSum === 0.3)

// 前端推荐：转为整数“分”计算后再除以 100
const centsSum = (Math.round(0.1 * 100) + Math.round(0.2 * 100)) / 100
console.log("按整数分安全计算   =>", centsSum)`,
    javaCode: `double raw = 0.1 + 0.2; // Java 的 double 同样遵循 IEEE 754，一样会失真！
// 后端铁律：金额字段一律用 BigDecimal 字符串构造器
BigDecimal exact = new BigDecimal("0.1").add(new BigDecimal("0.2"));

System.out.println("double 0.1 + 0.2     => " + raw);
System.out.println("BigDecimal(\"0.1\")+... => " + exact);`,
    javaExpectedOutput: `double 0.1 + 0.2     => 0.30000000000000004\nBigDecimal("0.1")+... => 0.3`,
    insight:
      '注意 Java 里也千万别写 new BigDecimal(0.1)（传入的 double 本身已带尾数误差），必须写 new BigDecimal("0.1") 或 BigDecimal.valueOf(0.1)！',
  },
  {
    id: 'exp-truthy-array',
    title: '4. 空数组真假之谜：Boolean([]) 竟然是 true！',
    badge: '后端易错',
    question: '后端同学写前端条件渲染时，写 if (tasks) 判断列表非空会发生什么？改改看！',
    jsCode: `const emptyList = []
const emptyObj = {}

console.log("Boolean([]) 空数组是真值吗？ =>", Boolean(emptyList))
console.log("Boolean({}) 空对象是真值吗？ =>", Boolean(emptyObj))
console.log("正确判非空 emptyList.length > 0 =>", emptyList.length > 0)`,
    javaCode: `List<String> emptyList = List.of();

// Java 编译期直接拒绝 if (emptyList)，强制写出语义明确的判空：
System.out.println("emptyList.isEmpty() => " + emptyList.isEmpty());`,
    javaExpectedOutput: 'emptyList.isEmpty() => true',
    insight:
      '在 JS 中所有对象（包括空数组 []、空对象 {}、new Boolean(false)）转布尔值都是 true！Vue 模板里写 v-if="tasks" 在空列表时依然会渲染容器，必须写 v-if="tasks.length > 0"。',
  },
  {
    id: 'exp-sort-mutate',
    title: '5. 原地篡改陷阱：arr.sort() 会偷偷改掉原数组！',
    badge: '响应式陷阱',
    question: '在 Vue 计算属性里直接 return props.list.sort() 为什么被 ESLint 严令禁止？运行看 original 的变化！',
    jsCode: `const original = [30, 10, 20]

// 安全做法：先浅拷贝 [...original] 再排序（注意数字排序必须传比较函数！）
const safeSorted = [...original].sort((a, b) => a - b)
console.log("安全拷贝排序后 original 保持不变 =>", original, "结果 =>", safeSorted)

// 错误做法1：不传比较函数默认按字典序排！（100 会排在 20 前面！）
console.log("[100, 20, 3].sort() 默认字典序坑 =>", [100, 20, 3].sort())`,
    javaCode: `var fixed = List.of(30, 10, 20);
// Stream.sorted() 天然返回全新不可变列表，绝不触碰原集合：
var sorted = fixed.stream().sorted().toList();

System.out.println("原集合 fixed  => " + fixed);
System.out.println("新集合 sorted => " + sorted);`,
    javaExpectedOutput: `原集合 fixed  => [30, 10, 20]\n新集合 sorted => [10, 20, 30]`,
    insight:
      'JS Array.sort 有双重陷阱：① 直接原地修改原数组；② 不传回调时竟然把数字转成字符串按 ASCII 码排（[100, 20].sort() 变成 [100, 20]）！数字排序永远写 (a, b) => a - b。',
  },
  {
    id: 'exp-eventloop',
    title: '6. 异步时序透视：同步代码 vs Promise 微任务 vs setTimeout 宏任务',
    badge: '核心机制',
    question: '猜猜看 1、2、3、4 的打印顺序？亲手运行验证浏览器单线程事件循环调度规则！',
    jsCode: `const order = []
order.push("1. 同步主线程开始")

setTimeout(() => {
  order.push("4. setTimeout 宏任务（下一轮）")
}, 0)

Promise.resolve().then(() => {
  order.push("3. Promise.then 微任务（本轮末尾优先清空）")
})

order.push("2. 同步主线程结束")

// 等一帧收集全部异步输出：
await new Promise(r => setTimeout(r, 10))
console.log("真实执行顺序：", order)`,
    javaCode: `// JVM 多线程并发执行，顺序取决于操作系统线程调度器（除非显式 join 编排）：
var f = CompletableFuture.runAsync(() ->
    System.out.println("子线程 [" + Thread.currentThread().getName() + "] 异步执行")
);
System.out.println("主线程 [" + Thread.currentThread().getName() + "] 继续往下走");
f.join();`,
    javaExpectedOutput: `主线程 [main] 继续往下走\n子线程 [ForkJoinPool.commonPool-worker-1] 异步执行`,
    insight:
      'Vue 3 的 DOM 异步批量更新（nextTick）正是建立在 Promise 微任务队列之上：你在同步函数里连改 100 次 count.value++，组件只会在同步代码跑完后的微任务阶段重绘 1 次！',
  },
]
