export type JavaTargetMode = 'record' | 'entity'
export type TsTargetMode = 'interface' | 'zod'

export interface GeneratedContract {
  ok: boolean
  error?: string
  tsCode: string
  zodCode: string
  javaCode: string
  apiTsCode: string
  apiJavaCode: string
  insights: string[]
}

export interface ContractPreset {
  id: string
  label: string
  rootName: string
  json: string
}

export const contractPresets: ContractPreset[] = [
  {
    id: 'preset-task',
    label: '任务单表模型（含可空与版本锁）',
    rootName: 'TaskDto',
    json: JSON.stringify(
      {
        id: 101,
        title: '完成 Spring Boot 3 接口契约联调',
        done: false,
        priority: 'HIGH',
        dueNote: null,
        createdAt: '2026-12-08T10:30:00Z',
        version: 0,
      },
      null,
      2,
    ),
  },
  {
    id: 'preset-order',
    label: '电商订单报文（含小数金额与嵌套明细）',
    rootName: 'OrderDetail',
    json: JSON.stringify(
      {
        orderId: 90021,
        status: 'PAID',
        totalAmount: 199.85,
        buyer: {
          userId: 42,
          nickname: 'Agan',
        },
        items: [
          {
            sku: 'BOOK-TS-JAVA',
            quantity: 2,
            unitPrice: 99.9,
          },
          {
            sku: 'STICKER-PACK',
            quantity: 1,
            unitPrice: 0.05,
            giftNote: '附赠贴纸',
          },
        ],
        paidAt: '2026-12-08T11:20:00Z',
      },
      null,
      2,
    ),
  },
  {
    id: 'preset-patch',
    label: 'PATCH 局部更新入参（包装类 vs 可选属性）',
    rootName: 'UpdateTaskRequest',
    json: JSON.stringify(
      {
        title: '仅修改标题与状态',
        done: true,
        priority: null,
        version: 2,
      },
      null,
      2,
    ),
  },
]

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/
const ENUM_LIKE_RE = /^[A-Z][A-Z0-9_]{1,24}$/
const MONEY_KEY_RE = /(?:price|amount|fee|cost|balance|rate|money)/i
const ID_KEY_RE = /^(?:id|.*Id|version)$/

function toPascalCase(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_]/g, ' ')
  const parts = cleaned
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_]+/)
    .filter(Boolean)
  if (!parts.length) return 'GeneratedModel'
  const joined = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('')
  return /^\d/.test(joined) ? `Model${joined}` : joined
}

function toSnakeCase(raw: string): string {
  return raw
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .toLowerCase()
    .replace(/^_|_$/g, '')
}

function singularize(key: string): string {
  if (key.endsWith('ies') && key.length > 3) return key.slice(0, -3) + 'y'
  if (key.endsWith('s') && !key.endsWith('ss') && key.length > 2) return key.slice(0, -1)
  return key + 'Item'
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val)
}

interface MergedSample {
  merged: Record<string, unknown>
  optionalKeys: Set<string>
  nullableKeys: Set<string>
}

function mergeObjectSamples(samples: Record<string, unknown>[]): MergedSample {
  const limited = samples.slice(0, 10)
  const allKeys = new Set<string>()
  for (const obj of limited) {
    for (const k of Object.keys(obj)) allKeys.add(k)
  }

  const merged: Record<string, unknown> = {}
  const optionalKeys = new Set<string>()
  const nullableKeys = new Set<string>()

  for (const key of allKeys) {
    let representative: unknown = undefined
    let hasPresent = false
    for (const obj of limited) {
      if (!Object.hasOwn(obj, key)) {
        optionalKeys.add(key)
        continue
      }
      hasPresent = true
      const v = obj[key]
      if (v === null) {
        nullableKeys.add(key)
      } else if (representative === undefined || representative === null) {
        representative = v
      }
    }
    merged[key] = hasPresent ? (representative ?? null) : null
  }

  return { merged, optionalKeys, nullableKeys }
}

function objectSignature(obj: Record<string, unknown>): string {
  return Object.keys(obj)
    .sort()
    .map(k => `${k}:${Array.isArray(obj[k]) ? 'arr' : obj[k] === null ? 'null' : typeof obj[k]}`)
    .join('|')
}

export function generateContractFromJson(
  rawJson: string,
  rootNameInput = 'TaskItem',
  javaMode: JavaTargetMode = 'record',
): GeneratedContract {
  let parsed: unknown
  try {
    parsed = JSON.parse(rawJson)
  } catch (err) {
    return {
      ok: false,
      error: `JSON 语法错误：${err instanceof Error ? err.message : String(err)}`,
      tsCode: '',
      zodCode: '',
      javaCode: '',
      apiTsCode: '',
      apiJavaCode: '',
      insights: [],
    }
  }

  let rootSample: MergedSample
  if (Array.isArray(parsed)) {
    const objItems = parsed.filter(isPlainObject)
    if (!objItems.length) {
      return {
        ok: false,
        error: '请输入一个 JSON 对象（如 { "id": 1 }）或包含对象的 JSON 数组。',
        tsCode: '',
        zodCode: '',
        javaCode: '',
        apiTsCode: '',
        apiJavaCode: '',
        insights: [],
      }
    }
    rootSample = mergeObjectSamples(objItems)
  } else if (isPlainObject(parsed)) {
    rootSample = { merged: parsed, optionalKeys: new Set(), nullableKeys: new Set() }
  } else {
    return {
      ok: false,
      error: '请输入一个 JSON 对象（如 { "id": 1 }）或包含对象的 JSON 数组。',
      tsCode: '',
      zodCode: '',
      javaCode: '',
      apiTsCode: '',
      apiJavaCode: '',
      insights: [],
    }
  }

  const rootName = toPascalCase(rootNameInput)
  const tsBlocks: string[] = []
  const zodBlocks: string[] = []
  const javaRecordBlocks: string[] = []
  const modelSignatures = new Map<string, string>()
  const javaImports = new Set<string>()
  const insightSet = new Set<string>()

  const isPatchLike = /update|patch/i.test(rootName)
  if (isPatchLike) {
    insightSet.add(
      '检测到 Update/Patch 命名：TS 属性已自动添加 ? 可选修饰符，Java 字段已全部切换为允许 null 的包装类型（Boolean / Long / Integer），避免未传字段被默认值 false/0 意外覆盖。',
    )
  }

  function resolveModelName(desiredName: string, parentName: string, sig: string): { name: string; reuse: boolean } {
    const existing = modelSignatures.get(desiredName)
    if (!existing) {
      modelSignatures.set(desiredName, sig)
      return { name: desiredName, reuse: false }
    }
    if (existing === sig) {
      return { name: desiredName, reuse: true }
    }
    const disambiguated = `${parentName}${desiredName}`
    const existingDis = modelSignatures.get(disambiguated)
    if (existingDis === sig) {
      return { name: disambiguated, reuse: true }
    }
    modelSignatures.set(disambiguated, sig)
    insightSet.add(
      `检测到同名但结构不同的嵌套对象 "${desiredName}"：已自动消歧为 ${disambiguated}，避免后出现的结构被静默跳过。`,
    )
    return { name: disambiguated, reuse: false }
  }

  function inferField(
    key: string,
    val: unknown,
    forceNullableBox: boolean,
    parentName: string,
    isNullable: boolean,
  ): { tsType: string; zodType: string; javaType: string; validationAnno?: string } {
    const wrapNull = (ts: string, zod: string) => ({
      tsType: isNullable && !ts.includes('null') ? `${ts} | null` : ts,
      zodType: isNullable && !zod.includes('.nullable()') ? `${zod}.nullable()` : zod,
    })

    if (val === null) {
      insightSet.add(
        `字段 "${key}" 值为 null：TS 映射为可空联合类型，Java 必须使用引用/包装类型（不能用基本类型 boolean/long/int）。`,
      )
      if (/done|enabled|active|flag/i.test(key)) {
        return { tsType: 'boolean | null', zodType: 'z.boolean().nullable()', javaType: 'Boolean' }
      }
      if (ID_KEY_RE.test(key)) {
        return { tsType: 'number | null', zodType: 'z.number().int().nullable()', javaType: 'Long' }
      }
      return { tsType: 'string | null', zodType: 'z.string().nullable()', javaType: 'String' }
    }

    if (typeof val === 'boolean') {
      return {
        ...wrapNull('boolean', 'z.boolean()'),
        javaType: forceNullableBox || isNullable ? 'Boolean' : 'boolean',
      }
    }

    if (typeof val === 'number') {
      if (!Number.isInteger(val) || MONEY_KEY_RE.test(key)) {
        javaImports.add('import java.math.BigDecimal;')
        javaImports.add('import jakarta.validation.constraints.PositiveOrZero;')
        insightSet.add(
          `字段 "${key}" 为小数或金额语义：Java 侧自动采用高精度 BigDecimal（严禁在后端用 double 计算金额）。`,
        )
        return {
          ...wrapNull('number', 'z.number().nonnegative()'),
          javaType: 'BigDecimal',
          validationAnno: '@PositiveOrZero',
        }
      }
      const useLong = ID_KEY_RE.test(key) || Math.abs(val) > 2_147_483_647
      if (useLong) {
        return {
          ...wrapNull('number', 'z.number().int()'),
          javaType: forceNullableBox || isNullable ? 'Long' : 'long',
        }
      }
      return {
        ...wrapNull('number', 'z.number().int()'),
        javaType: forceNullableBox || isNullable ? 'Integer' : 'int',
      }
    }

    if (typeof val === 'string') {
      if (ISO_DATE_RE.test(val)) {
        javaImports.add('import java.time.Instant;')
        insightSet.add(
          `字段 "${key}" 为 ISO-8601 时间戳：TS 传输层为 string，Java 17 推荐使用 Instant 由 Jackson 自动双向序列化。`,
        )
        return { ...wrapNull('string', 'z.string().datetime()'), javaType: 'Instant' }
      }
      if (ENUM_LIKE_RE.test(val)) {
        insightSet.add(
          `字段 "${key}" ("${val}") 呈全大写常量风格：前端建议收敛为字符串字面量联合类型（如 '${val}' | ...），后端建议定义为 Java enum。`,
        )
        return {
          ...wrapNull(`'${val}' | (string & {})`, 'z.string().min(1)'),
          javaType: 'String',
          validationAnno: forceNullableBox || isNullable ? undefined : '@NotBlank',
        }
      }
      if (!forceNullableBox && !isNullable) {
        javaImports.add('import jakarta.validation.constraints.NotBlank;')
      }
      return {
        ...wrapNull('string', forceNullableBox || isNullable ? 'z.string()' : 'z.string().min(1)'),
        javaType: 'String',
        validationAnno: forceNullableBox || isNullable ? undefined : '@NotBlank',
      }
    }

    if (Array.isArray(val)) {
      javaImports.add('import java.util.List;')
      if (val.length === 0) {
        return { ...wrapNull('unknown[]', 'z.array(z.unknown())'), javaType: 'List<Object>' }
      }
      const objElems = val.filter(isPlainObject)
      if (objElems.length > 0) {
        const mergedChild = mergeObjectSamples(objElems)
        if (objElems.length > 1 && (mergedChild.optionalKeys.size > 0 || mergedChild.nullableKeys.size > 0)) {
          insightSet.add(
            `数组 "${key}" 包含多条样本且字段存在差异：已自动合并多元素推断可选属性（?）与可空类型，避免只看首项漏字段。`,
          )
        }
        const desired = toPascalCase(singularize(key))
        const sig = objectSignature(mergedChild.merged)
        const { name: childName, reuse } = resolveModelName(desired, parentName, sig)
        if (!reuse) {
          buildModel(childName, mergedChild, false)
        }
        javaImports.add('import jakarta.validation.Valid;')
        return {
          ...wrapNull(`${childName}[]`, `z.array(${childName}Schema)`),
          javaType: `List<${childName}>`,
          validationAnno: '@Valid',
        }
      }
      const elem = inferField(singularize(key), val[0], true, parentName, false)
      return {
        ...wrapNull(`${elem.tsType}[]`, `z.array(${elem.zodType})`),
        javaType: `List<${elem.javaType}>`,
      }
    }

    if (isPlainObject(val)) {
      const desired = toPascalCase(key)
      const sig = objectSignature(val)
      const { name: childName, reuse } = resolveModelName(desired, parentName, sig)
      if (!reuse) {
        buildModel(childName, { merged: val, optionalKeys: new Set(), nullableKeys: new Set() }, false)
      }
      javaImports.add('import jakarta.validation.Valid;')
      return {
        ...wrapNull(childName, `${childName}Schema`),
        javaType: childName,
        validationAnno: '@Valid',
      }
    }

    return { tsType: 'unknown', zodType: 'z.unknown()', javaType: 'Object' }
  }

  function buildModel(name: string, sample: MergedSample, isRoot: boolean) {
    const tsSlot = tsBlocks.length
    tsBlocks.push('')
    const javaSlot = javaRecordBlocks.length
    javaRecordBlocks.push('')

    const entries = Object.entries(sample.merged)
    const rootForceBox = (isRoot && isPatchLike) || (isRoot && javaMode === 'entity')

    const resolvedFields = entries.map(([k, v]) => {
      const isOptional = (isRoot && isPatchLike) || sample.optionalKeys.has(k)
      const isNullable = sample.nullableKeys.has(k)
      const fieldBox = rootForceBox || isOptional || isNullable
      return {
        key: k,
        val: v,
        isOptional,
        isNullable,
        ...inferField(k, v, fieldBox, name, isNullable),
      }
    })

    const tsLines = resolvedFields.map(f => {
      const ro = f.key === 'id' || f.key === 'createdAt' ? 'readonly ' : ''
      const optMark = f.isOptional ? '?' : ''
      return `  ${ro}${f.key}${optMark}: ${f.tsType}`
    })
    tsBlocks[tsSlot] = `export interface ${name} {\n${tsLines.join('\n')}\n}`

    // Push Zod schema AFTER child models are built so child Schemas are declared before parent references them
    const zodLines = resolvedFields.map(f => {
      const zodExpr = f.isOptional ? `${f.zodType}.optional()` : f.zodType
      return `  ${f.key}: ${zodExpr},`
    })
    zodBlocks.push(
      `export const ${name}Schema = z.object({\n${zodLines.join('\n')}\n})\nexport type ${name} = z.infer<typeof ${name}Schema>`,
    )

    if (javaMode === 'record' || !isRoot) {
      const compLines = resolvedFields.map(f => {
        const anno = f.validationAnno ? `${f.validationAnno} ` : ''
        return `    ${anno}${f.javaType} ${f.key}`
      })
      javaRecordBlocks[javaSlot] = `public record ${name}(\n${compLines.join(',\n')}\n) {}`
    } else {
      javaImports.add('import jakarta.persistence.*;')
      insightSet.add(
        'JPA @Entity 为什么不能写成 Java record？因为 Hibernate 延迟加载代理与反射实例化强制要求“无参非 private 构造器”与“可变状态生命周期”，所以实战中“数据库用 @Entity class，接口传输用 record DTO”！',
      )
      const tableName = toSnakeCase(name.replace(/(?:Dto|Entity|Response|Item)$/i, '')) + 's'
      const fieldBlocks = resolvedFields.map(f => {
        if (f.key === 'id' || f.key.endsWith('Id')) {
          return `    @Id\n    @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long ${f.key};`
        }
        if (f.key === 'version') {
          return `    @Version\n    private Long version;`
        }
        const colNull = f.val === null || f.isOptional || f.isNullable ? '' : '(nullable = false)'
        return `    @Column${colNull}\n    private ${f.javaType === 'long' ? 'Long' : f.javaType} ${f.key};`
      })
      javaRecordBlocks[javaSlot] =
        `@Entity\n@Table(name = "${tableName}")\npublic class ${name.replace(/Dto$/i, '')}Entity {\n\n${fieldBlocks.join('\n\n')}\n\n    protected ${name.replace(/Dto$/i, '')}Entity() {\n        // JPA 规范要求的无参构造器\n    }\n}`
    }
  }

  modelSignatures.set(rootName, objectSignature(rootSample.merged))
  buildModel(rootName, rootSample, true)

  const sortedImports = [...javaImports].sort()
  const javaHeader = sortedImports.length ? `${sortedImports.join('\n')}\n\n` : ''
  const orderedTs = tsBlocks.filter(Boolean).join('\n\n')
  const orderedZod = `import { z } from 'zod'\n\n${zodBlocks.filter(Boolean).join('\n\n')}`
  const orderedJava = javaHeader + javaRecordBlocks.filter(Boolean).join('\n\n')

  if (!insightSet.size) {
    insightSet.add('TS interface 在编译为 JS 后会完全擦除；前端运行时校验可用 Zod，Java record 则在运行期保留完整类型与校验注解。')
  }

  const baseStem = toSnakeCase(
    rootName
      .replace(/^(?:Create|Update|Patch)/i, '')
      .replace(/(?:Dto|Entity|Response|Request|Detail|Item)$/i, ''),
  ) || 'resource'
  const resourcePlural = baseStem.endsWith('s') ? baseStem : `${baseStem}s`
  const endpointBase = `/api/${resourcePlural.replace(/_/g, '-')}`
  const controllerClass = `${toPascalCase(baseStem)}Controller`
  const javaParamType = javaMode === 'entity' ? `${rootName.replace(/Dto$/i, '')}Entity` : rootName

  const apiTsCode = isPatchLike
    ? [
        `export async function patch${toPascalCase(baseStem)}(id: number, body: ${rootName}): Promise<${rootName}> {`,
        `  const res = await fetch(\`${endpointBase}/\${id}\`, {`,
        `    method: 'PATCH',`,
        `    headers: { 'Content-Type': 'application/json' },`,
        `    body: JSON.stringify(body),`,
        `    signal: AbortSignal.timeout(8000),`,
        `  })`,
        `  if (!res.ok) throw new Error(\`HTTP \${res.status}\`)`,
        `  const envelope = await res.json()`,
        `  return envelope.data`,
        `}`,
      ].join('\n')
    : [
        `export async function submit${rootName}(body: ${rootName}): Promise<${rootName}> {`,
        `  const res = await fetch('${endpointBase}', {`,
        `    method: 'POST',`,
        `    headers: { 'Content-Type': 'application/json' },`,
        `    body: JSON.stringify(body),`,
        `    signal: AbortSignal.timeout(8000),`,
        `  })`,
        `  if (!res.ok) throw new Error(\`HTTP \${res.status}\`)`,
        `  const envelope = await res.json()`,
        `  return envelope.data`,
        `}`,
      ].join('\n')

  const apiJavaCode = isPatchLike
    ? [
        `@RestController`,
        `@RequestMapping("${endpointBase}")`,
        `public class ${controllerClass} {`,
        ``,
        `    @PatchMapping("/{id}")`,
        `    public ApiResponse<${javaParamType}> update(`,
        `        @PathVariable long id,`,
        `        @Valid @RequestBody ${javaParamType} input`,
        `    ) {`,
        `        return ApiResponse.ok(service.update(id, input));`,
        `    }`,
        `}`,
      ].join('\n')
    : [
        `@RestController`,
        `@RequestMapping("${endpointBase}")`,
        `public class ${controllerClass} {`,
        ``,
        `    @PostMapping`,
        `    @ResponseStatus(HttpStatus.CREATED)`,
        `    public ApiResponse<${javaParamType}> create(@Valid @RequestBody ${javaParamType} input) {`,
        `        return ApiResponse.ok(service.create(input));`,
        `    }`,
        `}`,
      ].join('\n')

  return {
    ok: true,
    tsCode: orderedTs,
    zodCode: orderedZod,
    javaCode: orderedJava,
    apiTsCode,
    apiJavaCode,
    insights: [...insightSet],
  }
}
