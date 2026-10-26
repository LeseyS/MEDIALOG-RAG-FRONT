export interface ImageResponse {
  id: number
  url: string
  caption: string
  file: string
  icon: boolean
}

export interface SectionResponse {
  key: string
  title: string
  breadcrumbs: string[]
  markdown: string
  chm_link: string
  web_link?: string
  score: number
  images: ImageResponse[]
}

export interface SearchResponse {
  sections: SectionResponse[]
  query_id?: number
}

export type DegradedReason = 'llm disabled' | 'llm unavailable' | 'nothing found'

export interface UsageResponse {
  prompt_tokens: number
  completion_tokens: number
}

export interface AnswerResponse {
  answer: string
  model?: string
  degraded: boolean
  reason?: DegradedReason
  usage?: UsageResponse
  sections: SectionResponse[]
  query_id?: number
}

export type Source = 'help' | 'tasks'

export interface TaskResponse {
  task_id: number
  title: string
  summary: string
  url: string
  status: string
  keywords: string[]
  created_at: string
  last_activity_at?: string
  score: number
}

export interface TaskSearchResponse {
  degraded: boolean
  reason?: 'embedder unavailable'
  tasks: TaskResponse[]
  query_id?: number
}

export interface ComponentResponse {
  ok: boolean
  error?: string
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'down'
  postgres: ComponentResponse
  embedder: ComponentResponse
  model?: string
  device?: string
  dimension?: number
}

export interface User {
  email: string
}

export interface HistoryItem {
  query_id: number
  query: string
  created_at: string
  answer?: string
  degraded: boolean
  reason?: DegradedReason
}

export interface HistoryResponse {
  items: HistoryItem[]
}

export interface ErrorResponse {
  error: string
}
