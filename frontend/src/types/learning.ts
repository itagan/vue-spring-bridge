export type LearningDirection = 'vue-to-java' | 'java-to-vue'
export type ContentStage = 'L1' | 'L2' | 'L3'
export type LearningStageFilter = 'all' | ContentStage
export type ThemeMode = 'light' | 'dark'
export type CodeLanguage = 'typescript' | 'javascript' | 'java' | 'xml' | 'json' | 'bash'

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

export interface PipelineStage {
  id: string
  layer: 'vue' | 'pinia' | 'http' | 'filter' | 'controller' | 'service' | 'jpa'
  label: string
  tech: string
  summary: string
  fileId: string
  focusMarker: string
}
