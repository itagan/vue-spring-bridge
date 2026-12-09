export interface RunResult {
  ok: boolean
  logs: string[]
  returnValue?: string
  error?: string
  durationMs: number
}

function formatVal(val: unknown): string {
  if (val === undefined) return 'undefined'
  if (val === null) return 'null'
  if (typeof val === 'number' && Object.is(val, -0)) return '-0'
  if (typeof val === 'number' && Number.isNaN(val)) return 'NaN'
  if (typeof val === 'string') return JSON.stringify(val)
  if (typeof val === 'function') return `[Function ${val.name || 'anonymous'}]`
  if (val instanceof Map) {
    return `Map(${val.size}) ${JSON.stringify(Object.fromEntries(val))}`
  }
  if (val instanceof Set) {
    return `Set(${val.size}) ${JSON.stringify([...val])}`
  }
  if (val instanceof Error) {
    return `${val.name}: ${val.message}`
  }
  try {
    return JSON.stringify(val)
  } catch {
    return String(val)
  }
}

/**
 * Lightweight TypeScript syntax stripper for browser-side snippet execution
 * without bundling a multi-megabyte compiler.
 */
export function stripBasicTypeScript(source: string): string {
  let code = source

  // Remove multi-line interface / declare module blocks
  code = code.replace(/^\s*(?:export\s+)?(?:declare\s+module\s+[^\n{]+|interface\s+\w+(?:<[^>]+>)?)\s*\{[\s\S]*?^\s*\}/gm, '')
  // Remove single-line or multi-line type aliases
  code = code.replace(/^\s*(?:export\s+)?type\s+\w+(?:<[^>]+>)?\s*=[^\n]+(?:\n\s*\|[^\n]+)*/gm, '')
  // Strip import lines and leading export keyword
  code = code.replace(/^\s*import\s+[^\n]+$/gm, '')
  code = code.replace(/^\s*export\s+(?=(?:const|let|var|function|async|class)\b)/gm, '')
  // Strip class field modifiers (private/public/readonly)
  code = code.replace(/\b(?:private|protected|public)\s+(?:readonly\s+)?/g, '')
  code = code.replace(/\breadonly\s+(?=[a-zA-Z_$])/g, '')
  // Strip generic type arguments on calls like ref<Task[]>([]) or Map<string, number>()
  code = code.replace(/\b([a-zA-Z_$][\w$]*)\s*<[^>\n;()]+>(?=\s*\()/g, '$1')
  // Strip function return type annotations ): Type { or ): Type =>
  code = code.replace(/\)\s*:\s*[A-Za-z_$][\w$<>[\]|&\s?,.:]*?(?=\s*(?:\{|=>))/g, ')')
  // Strip variable & parameter type annotations (: readonly string[], : string | null, etc.)
  code = code.replace(
    /(\b[a-zA-Z_$][\w$]*\??)\s*:\s*(?:readonly\s+)?[A-Za-z_$"(][\w$<>[\]|&"'\s]*?(?=\s*(?:=|,|\)|;|\n|$))/g,
    '$1',
  )
  // Remove optional parameter '?' marker left behind (foo?: -> foo)
  code = code.replace(/(\b[a-zA-Z_$][\w$]*)\?(?=\s*(?:,|\)|=))/g, '$1')
  // Remove `as Type` assertions
  code = code.replace(/\s+as\s+(?:const|[A-Z][\w.<>[\]|&\s]*)/g, '')

  return code
}

const OUTER_FIXTURES = `
const tasks = [{ id: 1, title: "读文档", done: true, priority: "HIGH" }, { id: 2, title: "发请求", done: false, priority: "LOW" }];
const task = { id: 1, title: "读文档", done: true, priority: "HIGH", tags: ["核心"] };
const items = tasks;
const list = ["读文档", "发请求"];
const titles = ["读文档", "发请求"];
const minutes = [25, 10, 15];
const patch = { done: true };
const text = "  Vue   Spring  ";
const rawText = '{"id":1,"title":"读文档"}';
let title = "读文档";
let done = false;
let priority = "HIGH";
const fetchTasks = async () => tasks;
const fetchLabels = async () => ["高优", "常规"];
const submitBatch = async (chunk) => chunk.length;
`

const WORKER_BOOTSTRAP = `
function formatVal(val) {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'number' && Object.is(val, -0)) return '-0';
  if (typeof val === 'number' && Number.isNaN(val)) return 'NaN';
  if (typeof val === 'string') return JSON.stringify(val);
  if (typeof val === 'function') return '[Function ' + (val.name || 'anonymous') + ']';
  if (val instanceof Map) return 'Map(' + val.size + ') ' + JSON.stringify(Object.fromEntries(val));
  if (val instanceof Set) return 'Set(' + val.size + ') ' + JSON.stringify([...val]);
  if (val instanceof Error) return val.name + ': ' + val.message;
  try { return JSON.stringify(val); } catch { return String(val); }
}
self.onmessage = async (event) => {
  const logs = [];
  const start = performance.now();
  const mockConsole = {
    log: (...args) => logs.push(args.map(formatVal).join(' ')),
    info: (...args) => logs.push(args.map(formatVal).join(' ')),
    warn: (...args) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
    error: (...args) => logs.push('[error] ' + args.map(formatVal).join(' ')),
  };
  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    const fn = new AsyncFunction('console', event.data);
    const ret = await fn(mockConsole);
    const durationMs = Math.max(0.1, Math.round((performance.now() - start) * 10) / 10);
    self.postMessage({
      ok: true,
      logs,
      returnValue: ret !== undefined ? formatVal(ret) : undefined,
      durationMs,
    });
  } catch (err) {
    const durationMs = Math.max(0.1, Math.round((performance.now() - start) * 10) / 10);
    self.postMessage({
      ok: false,
      logs,
      error: err instanceof Error ? err.name + ': ' + err.message : String(err),
      durationMs,
    });
  }
};
`

function canUseWebWorker(): boolean {
  return (
    typeof Worker !== 'undefined' &&
    typeof Blob !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function'
  )
}

function runInWorker(body: string, timeoutMs = 2500): Promise<RunResult> {
  return new Promise(resolve => {
    const blob = new Blob([WORKER_BOOTSTRAP], { type: 'text/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url)
    let settled = false

    const cleanup = () => {
      worker.terminate()
      URL.revokeObjectURL(url)
    }

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve({
        ok: false,
        logs: [],
        error: `执行超时（超过 ${timeoutMs}ms，已强制终止死循环）`,
        durationMs: timeoutMs,
      })
    }, timeoutMs)

    worker.onmessage = (event: MessageEvent<RunResult>) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      cleanup()
      resolve(event.data)
    }

    worker.onerror = (event: ErrorEvent) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      cleanup()
      resolve({
        ok: false,
        logs: [],
        error: event.message || '沙盒执行发生未知错误',
        durationMs: 0.1,
      })
    }

    worker.postMessage(body)
  })
}

async function runInMainThread(body: string, timeoutMs = 2500): Promise<RunResult> {
  const logs: string[] = []
  const start = performance.now()

  const mockConsole = {
    log: (...args: unknown[]) => logs.push(args.map(formatVal).join(' ')),
    info: (...args: unknown[]) => logs.push(args.map(formatVal).join(' ')),
    warn: (...args: unknown[]) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
    error: (...args: unknown[]) => logs.push('[error] ' + args.map(formatVal).join(' ')),
  }

  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (
      ...args: string[]
    ) => (c: typeof mockConsole) => Promise<unknown>

    const fn = new AsyncFunction('console', body)
    const ret = await Promise.race([
      fn(mockConsole),
      new Promise((_, reject) => setTimeout(() => reject(new Error(`执行超时（超过 ${timeoutMs}ms）`)), timeoutMs)),
    ])

    const durationMs = Math.max(0.1, Math.round((performance.now() - start) * 10) / 10)
    return {
      ok: true,
      logs,
      returnValue: ret !== undefined ? formatVal(ret) : undefined,
      durationMs,
    }
  } catch (err) {
    const durationMs = Math.max(0.1, Math.round((performance.now() - start) * 10) / 10)
    return {
      ok: false,
      logs,
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
      durationMs,
    }
  }
}

/**
 * Executes a JS/TS snippet inside an isolated Web Worker (with hard terminate on infinite loops)
 * or falls back to an isolated async scope in non-Worker test environments (jsdom).
 */
export async function runJsSnippet(rawSource: string, isTypeScript = false): Promise<RunResult> {
  try {
    const base = isTypeScript ? stripBasicTypeScript(rawSource) : rawSource
    const cleaned = base.replace(/^\s*export\s+(?=(?:const|let|var|function|async|class)\b)/gm, '')

    // Detect last simple top-level const/let/var identifier so we can return its evaluated value
    const declMatches = [...cleaned.matchAll(/^[ \t]*(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=/gm)]
    const lastVar = declMatches.length ? declMatches[declMatches.length - 1][1] : null

    const tailReturn = lastVar ? `\n  return typeof ${lastVar} !== 'undefined' ? ${lastVar} : undefined;` : ''
    const body = `"use strict";\n${OUTER_FIXTURES}\n{\n${cleaned}${tailReturn}\n}`

    if (canUseWebWorker()) {
      return await runInWorker(body)
    }
    return await runInMainThread(body)
  } catch (err) {
    return {
      ok: false,
      logs: [],
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
      durationMs: 0.1,
    }
  }
}

export function canRunInSandbox(jsCode: string, group?: string): boolean {
  if (group === 'Vue 响应与组件') return false
  if (/\b(?:fetch|import\.meta|router\.beforeEach|process\.env)\b/.test(jsCode)) return false
  if (/^\s*import\s+/m.test(jsCode)) return false
  return true
}

export function wrapJavaForPlayground(javaCode: string): string {
  const trimmed = javaCode.trim()
  if (/class\s+\w+/.test(trimmed) && /static\s+void\s+main/.test(trimmed)) {
    return trimmed
  }
  const indented = trimmed
    .split('\n')
    .map(line => `        ${line}`)
    .join('\n')
  return `import java.math.*;
import java.time.*;
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
    record Task(long id, String title, boolean done, String priority) {}

    public static void main(String[] args) throws Exception {
        var tasks = List.of(
            new Task(1L, "读文档", true, "HIGH"),
            new Task(2L, "发请求", false, "LOW")
        );
${indented}
    }
}`
}
