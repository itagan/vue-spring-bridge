export type JavaTargetMode = 'record' | 'entity'

export interface GeneratedContract {
  ok: boolean
  error?: string
  tsCode: string
  javaCode: string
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
      javaCode: '',
      insights: [],
    }
  }

  const rootObj = Array.isArray(parsed) ? parsed[0] : parsed
  if (!rootObj || typeof rootObj !== 'object' || Array.isArray(rootObj)) {
    return {
      ok: false,
      error: '请输入一个 JSON 对象（如 { "id": 1 }）或包含对象的 JSON 数组。',
      tsCode: '',
      javaCode: '',
      insights: [],
    }
  }

  const rootName = toPascalCase(rootNameInput)
  const tsBlocks: string[] = []
  const javaRecordBlocks: string[] = []
  const builtModels = new Set<string>()
  const javaImports = new Set<string>()
  const insightSet = new Set<string>()

  const isPatchLike = /update|patch/i.test(rootName)
  if (isPatchLike) {
    insightSet.add(
      '检测到 Update/Patch 命名：TS 属性已自动添加 ? 可选修饰符，Java 字段已全部切换为允许 null 的包装类型（Boolean / Long / Integer），避免未传字段被默认值 false/0 意外覆盖。',
    )
  }

  function inferField(
    key: string,
    val: unknown,
    forceNullableBox: boolean,
  ): { tsType: string; javaType: string; validationAnno?: string } {
    if (val === null) {
      insightSet.add(
        `字段 "${key}" 值为 null：TS 映射为 string | null，Java 必须使用引用/包装类型（不能用基本类型 boolean/long/int）。`,
      )
      if (/done|enabled|active|flag/i.test(key)) return { tsType: 'boolean | null', javaType: 'Boolean' }
      if (ID_KEY_RE.test(key)) return { tsType: 'number | null', javaType: 'Long' }
      return { tsType: 'string | null', javaType: 'String' }
    }

    if (typeof val === 'boolean') {
      return {
        tsType: 'boolean',
        javaType: forceNullableBox ? 'Boolean' : 'boolean',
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
          tsType: 'number',
          javaType: 'BigDecimal',
          validationAnno: '@PositiveOrZero',
        }
      }
      const useLong = ID_KEY_RE.test(key) || Math.abs(val) > 2_147_483_647
      if (useLong) {
        return { tsType: 'number', javaType: forceNullableBox ? 'Long' : 'long' }
      }
      return { tsType: 'number', javaType: forceNullableBox ? 'Integer' : 'int' }
    }

    if (typeof val === 'string') {
      if (ISO_DATE_RE.test(val)) {
        javaImports.add('import java.time.Instant;')
        insightSet.add(
          `字段 "${key}" 为 ISO-8601 时间戳：TS 传输层为 string，Java 17 推荐使用 Instant 由 Jackson 自动双向序列化。`,
        )
        return { tsType: 'string', javaType: 'Instant' }
      }
      if (ENUM_LIKE_RE.test(val)) {
        insightSet.add(
          `字段 "${key}" ("${val}") 呈全大写常量风格：前端建议收敛为字符串字面量联合类型（如 '${val}' | ...），后端建议定义为 Java enum。`,
        )
        return {
          tsType: `'${val}' | (string & {})`,
          javaType: 'String',
          validationAnno: forceNullableBox ? undefined : '@NotBlank',
        }
      }
      if (!forceNullableBox) {
        javaImports.add('import jakarta.validation.constraints.NotBlank;')
      }
      return {
        tsType: 'string',
        javaType: 'String',
        validationAnno: forceNullableBox ? undefined : '@NotBlank',
      }
    }

    if (Array.isArray(val)) {
      javaImports.add('import java.util.List;')
      if (val.length === 0) {
        return { tsType: 'unknown[]', javaType: 'List<Object>' }
      }
      const first = val[0]
      if (first && typeof first === 'object' && !Array.isArray(first)) {
        const childName = toPascalCase(singularize(key))
        buildModel(childName, first as Record<string, unknown>, false)
        javaImports.add('import jakarta.validation.Valid;')
        return {
          tsType: `${childName}[]`,
          javaType: `List<${childName}>`,
          validationAnno: '@Valid',
        }
      }
      const elem = inferField(singularize(key), first, true)
      return {
        tsType: `${elem.tsType}[]`,
        javaType: `List<${elem.javaType}>`,
      }
    }

    if (typeof val === 'object') {
      const childName = toPascalCase(key)
      buildModel(childName, val as Record<string, unknown>, false)
      javaImports.add('import jakarta.validation.Valid;')
      return {
        tsType: childName,
        javaType: childName,
        validationAnno: '@Valid',
      }
    }

    return { tsType: 'unknown', javaType: 'Object' }
  }

  function buildModel(name: string, obj: Record<string, unknown>, isRoot: boolean) {
    if (builtModels.has(name)) return
    builtModels.add(name)

    const tsSlot = tsBlocks.length
    tsBlocks.push('')
    const javaSlot = javaRecordBlocks.length
    javaRecordBlocks.push('')

    const entries = Object.entries(obj)
    const optMark = isRoot && isPatchLike ? '?' : ''
    const forceBox = (isRoot && isPatchLike) || (isRoot && javaMode === 'entity')

    const resolvedFields = entries.map(([k, v]) => ({
      key: k,
      val: v,
      ...inferField(k, v, forceBox),
    }))

    const tsLines = resolvedFields.map(f => {
      const ro = f.key === 'id' || f.key === 'createdAt' ? 'readonly ' : ''
      return `  ${ro}${f.key}${optMark}: ${f.tsType}`
    })
    tsBlocks[tsSlot] = `export interface ${name} {\n${tsLines.join('\n')}\n}`

    if (javaMode === 'record' || !isRoot) {
      const compLines = resolvedFields.map(f => {
        const anno = f.validationAnno ? `${f.validationAnno} ` : ''
        return `    ${anno}${f.javaType} ${f.key}`
      })
      javaRecordBlocks[javaSlot] = `public record ${name}(\n${compLines.join(',\n')}\n) {}`
    } else {
      // Root JPA @Entity generation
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
        const colNull = f.val === null ? '' : '(nullable = false)'
        return `    @Column${colNull}\n    private ${f.javaType === 'long' ? 'Long' : f.javaType} ${f.key};`
      })
      javaRecordBlocks[javaSlot] =
        `@Entity\n@Table(name = "${tableName}")\npublic class ${name.replace(/Dto$/i, '')}Entity {\n\n${fieldBlocks.join('\n\n')}\n\n    protected ${name.replace(/Dto$/i, '')}Entity() {\n        // JPA 规范要求的无参构造器\n    }\n}`
    }
  }

  buildModel(rootName, rootObj as Record<string, unknown>, true)

  const sortedImports = [...javaImports].sort()
  const javaHeader = sortedImports.length ? `${sortedImports.join('\n')}\n\n` : ''
  const orderedTs = tsBlocks.filter(Boolean).join('\n\n')
  const orderedJava = javaHeader + javaRecordBlocks.filter(Boolean).join('\n\n')

  if (!insightSet.size) {
    insightSet.add('TS interface 在编译为 JS 后会完全擦除；Java record 在运行期保留完整类型与校验注解。')
  }

  return {
    ok: true,
    tsCode: orderedTs,
    javaCode: orderedJava,
    insights: [...insightSet],
  }
}
