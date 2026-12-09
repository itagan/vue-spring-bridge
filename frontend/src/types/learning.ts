export type LearningDirection = 'vue-to-java' | 'java-to-vue'
export type ContentStage = 'L1' | 'L2' | 'L3'
export type LearningStageFilter = 'all' | ContentStage
export type ThemeMode = 'light' | 'dark'
export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'java'
  | 'xml'
  | 'json'
  | 'bash'
  | 'properties'
  | 'plaintext'

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface SyntaxTopic {
  id: string
  title: string
  stage: ContentStage
  group: '值与类型' | '集合与数据处理' | '函数、异步与异常' | '实际开发常用技巧' | 'Vue 响应与组件'
  scenario: string
  jsCode: string
  tsCode: string
  tsNote: string
  javaCode: string
  result: string
  note: string
  why?: string
  feToBeTip?: string
  beToFeTip?: string
  advanced?: boolean
  antiPattern?: {
    bad: string
    good: string
    reason: string
  }
  quiz?: QuizQuestion
}

export interface ComparisonRow {
  dimension: string
  vueSide: string
  springSide: string
  takeaway: string
}

export interface StackComparisonPillar {
  id: string
  stage: ContentStage
  title: string
  subtitle: string
  summary: string
  rows: ComparisonRow[]
  vueCodeTitle: string
  vueCode: string
  springCodeTitle: string
  springCode: string
  pitfalls: string[]
  quiz: QuizQuestion
  relatedPairId?: string
}

export interface ProjectFileItem {
  id: string
  side: 'vue' | 'spring'
  path: string
  role: string
  language: CodeLanguage
  source: string
}

export interface FilePair {
  id: string
  title: string
  summary: string
  vueFileId: string
  springFileId: string
  vueHint?: string
  springHint?: string
  vueFocusMarker?: string
  springFocusMarker?: string
}

export interface CodeSample {
  title: string
  lang: CodeLanguage
  code: string
}

/** 工程化对照主题（Vue 工程 ↔ Spring 工程） */
export interface EngTopic {
  id: string
  icon: string
  title: string
  subtitle: string
  summary: string
  rows: ComparisonRow[]
  vueCode?: CodeSample
  springCode?: CodeSample
  pitfalls?: string[]
  relatedPairId?: string
}

export interface EngTreeNode {
  name: string
  depth: number
  kind: 'dir' | 'file' | 'external'
  note: string
  /** 对应关系键：两侧拥有相同键的节点互为对照 */
  match?: string[]
}

/** 速查表的一行：一个概念，两种写法 */
export interface CheatRow {
  id: string
  category: string
  concept: string
  ts: string
  java: string
  note?: string
  /** 优先使用的稳定语法卡语义 ID（如 syn-flatmap） */
  topicId?: string
  /** 兼容旧版：按语法卡标题匹配跳转详解 */
  topic?: string
}

/** 课程内容块 */
export type LessonBlock =
  | { type: 'syntax'; title: string; focusNote?: string }
  | { type: 'pillar'; id: string; focusNote?: string }
  | { type: 'pair'; id: string; focusNote?: string }
  | { type: 'eng'; id: string; focusNote?: string }
  | { type: 'magic'; id: string }
  | { type: 'tree' }
  | { type: 'cheat'; category: string }
  | { type: 'lab'; steps: string[] }
  | { type: 'playbook' }

export interface Lesson {
  id: string
  title: string
  stage: ContentStage
  minutes: number
  goals: string[]
  /** 类比桥：你已经会的 → 这里对应的 */
  bridge: { known: string; target: string; explain: string }
  blocks: LessonBlock[]
  takeaways: string[]
}

export interface CourseModule {
  id: string
  title: string
  summary: string
  lessons: Lesson[]
}

export interface Track {
  id: LearningDirection
  label: string
  audience: string
  promise: string
  knownLang: string
  targetLang: string
  modules: CourseModule[]
}

export interface PipelineStage {
  id: string
  layer: 'vue' | 'pinia' | 'http' | 'filter' | 'controller' | 'service' | 'jpa'
  label: string
  tech: string
  summary: string
  fileId: string
  focusMarker: string
}
