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
  {
    id: 'exp-foreach-async',
    title: '7. 异步遍历大坑：forEach 里写 async/await 根本不等待！',
    badge: '高频 Bug',
    question: '为什么在 Array.forEach 里 await 异步任务，“全部完成”竟然最先打印出来？改用 for...of 对比看看！',
    jsCode: `const delay = (ms, label) => new Promise(r => setTimeout(() => r(label), ms))
const badLog = []

// 陷阱：forEach 不会等待 async 回调返回的 Promise！
;[30, 10].forEach(async (ms, i) => {
  badLog.push(await delay(ms, "任务" + i))
})
badLog.push("forEach 后立刻执行（其实任务还没跑完！）")

await delay(50, "wait")
console.log("forEach 结果 =>", badLog)

// 正确串行写法：使用 for...of（需要并发时用 Promise.all + map）
const goodLog = []
for (const [i, ms] of [30, 10].entries()) {
  goodLog.push(await delay(ms, "任务" + i))
}
goodLog.push("for...of 真正全部完成后执行")
console.log("for...of 结果 =>", goodLog)`,
    javaCode: `// Java 的普通 for 循环天然按顺序同步等待；并发则显式用 CompletableFuture.allOf：
var log = new ArrayList<String>();
for (int i = 0; i < 2; i++) {
    log.add("任务" + i);
}
log.add("全部完成后执行");
System.out.println("Java 顺序执行 => " + log);`,
    javaExpectedOutput: 'Java 顺序执行 => [任务0, 任务1, 全部完成后执行]',
    insight:
      'Array.prototype.forEach 忽略回调返回值，根本不认识 Promise！需要按顺序串行等待请用 for...of；需要并发等待全部结束请用 await Promise.all(list.map(async ...))。',
  },
  {
    id: 'exp-json-stringify',
    title: '8. JSON 序列化暗坑：undefined 静默消失、NaN 变成 null',
    badge: '联调必考',
    question: '前端发 PATCH 请求时，对象里的 undefined、null 和 NaN 经过 JSON.stringify 后会变成什么？运行查看真实报文！',
    jsCode: `const payload = {
  title: "联调任务",
  priority: undefined, // 会被 JSON.stringify 直接删掉！
  dueNote: null,       // 保留为 null
  estimate: NaN,       // 会被静默转为 null！
}

const rawJson = JSON.stringify(payload)
console.log("实际发给后端的 JSON =>", rawJson)
console.log("是否包含 priority 键 =>", rawJson.includes("priority"))`,
    javaCode: `// Java Jackson 默认会序列化 null 字段（除非类或全局标注 @JsonInclude(NON_NULL)）
// 且 Java 的 Record/DTO 没有 undefined 概念，未传与显式 null 在反序列化后都是 null（除非用 JsonNode）
record Patch(String title, String priority, String dueNote) {}
System.out.println("Jackson 默认保留 null 字段，需区分未传与 null 时用 JsonNode.has()");`,
    javaExpectedOutput: 'Jackson 默认保留 null 字段，需区分未传与 null 时用 JsonNode.has()',
    insight:
      '这正好解释了 PATCH 联调的经典约定：前端把不想修改的字段设为 undefined（序列化时自动省略），把想清空的字段显式设为 null；同时切忌把 NaN/Infinity 放进 JSON（会被静默转成 null）。',
  },
  {
    id: 'exp-promise-allsettled',
    title: '9. 并发容错：Promise.all 一损俱损 vs allSettled 局部降级',
    badge: '并发实战',
    question: '当首页同时拉取「核心任务」与「非核心公告」时，如果公告接口超时报错，两种并发聚合表现有何不同？运行对比！',
    jsCode: `const coreApi = Promise.resolve(["任务A", "任务B"])
const noticeApi = Promise.reject(new Error("公告服务 503"))

// 1. Promise.all：任一失败立即整体抛错，连带核心任务也拿不到！
try {
  await Promise.all([coreApi, noticeApi])
} catch (err) {
  console.log("Promise.all 整体失败 =>", err.message)
}

// 2. Promise.allSettled：等待全部结束，成功与失败互不牵连
const settled = await Promise.allSettled([coreApi, noticeApi])
console.log("allSettled 独立结果 =>", settled.map(r => r.status === "fulfilled" ? r.value : "降级空公告"))`,
    javaCode: `// Java 用 CompletableFuture.handle / exceptionally 为单个弱依赖兜底：
var notice = CompletableFuture.<String>failedFuture(new RuntimeException("公告服务 503"))
    .handle((val, ex) -> ex == null ? val : "降级空公告");
System.out.println("Java handle 降级结果 => " + notice.join());`,
    javaExpectedOutput: 'Java handle 降级结果 => 降级空公告',
    insight:
      '强依赖（全部成功才能继续，如扣库存+创建订单）用 Promise.all；弱依赖看板聚合务必用 Promise.allSettled，让次要模块优雅降级而不是整页白屏。',
  },
  {
    id: 'exp-object-reference',
    title: '10. 浅拷贝暗坑：{ ...obj } 修改嵌套属性竟然改坏了原对象！',
    badge: '状态陷阱',
    question: '为什么用 { ...order } 拷贝表单草稿，改了 buyer.nickname 却把原列表数据也改掉了？对比 structuredClone 看看！',
    jsCode: `const original = { id: 1, buyer: { nickname: "Agan" } }

// 陷阱：展开运算符 ... 只拷贝第一层，buyer 依然指向同一个堆对象！
const shallow = { ...original }
shallow.buyer.nickname = "被浅拷贝误改"
console.log("浅拷贝后 original.buyer.nickname =>", original.buyer.nickname)

// 安全做法：使用原生 structuredClone 深拷贝
const deep = structuredClone(original)
deep.buyer.nickname = "深拷贝安全修改"
console.log("深拷贝后 original 保持不变 =>", original.buyer.nickname, "| deep =>", deep.buyer.nickname)`,
    javaCode: `// Java 不可变 record 字段为 final，天然杜绝外部直接修改原对象属性：
record Buyer(String nickname) {}
record Order(long id, Buyer buyer) {}
var original = new Order(1L, new Buyer("Agan"));
var updated = new Order(original.id(), new Buyer("安全重建"));
System.out.println("original => " + original.buyer().nickname() + " | updated => " + updated.buyer().nickname());`,
    javaExpectedOutput: 'original => Agan | updated => 安全重建',
    insight:
      '前端编辑嵌套表单草稿前，记得先用 structuredClone(toRaw(source)) 深拷贝隔离，避免用户输入一半点“取消”却已经污染了 Pinia 列表里的原数据。',
  },
]
