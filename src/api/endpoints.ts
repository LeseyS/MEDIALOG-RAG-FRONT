import { request } from './client'
import type {
  AnswerResponse,
  HealthResponse,
  HistoryItem,
  HistoryResponse,
  SearchResponse,
  TaskSearchResponse,
  User,
} from './types'

export function searchSections(query: string, signal?: AbortSignal): Promise<SearchResponse> {
  return request<SearchResponse>('/api/v1/search', { method: 'POST', body: { query }, signal })
}

export function searchTasks(query: string, signal?: AbortSignal): Promise<TaskSearchResponse> {
  return request<TaskSearchResponse>('/api/v1/tasks/search', { method: 'POST', body: { query }, signal })
}

export function answerQuestion(query: string, signal?: AbortSignal): Promise<AnswerResponse> {
  return request<AnswerResponse>('/api/v1/answer', { method: 'POST', body: { query }, signal })
}

export function health(): Promise<HealthResponse> {
  return request<HealthResponse>('/api/v1/health')
}

export function register(email: string, password: string): Promise<User> {
  return request<User>('/api/v1/auth/register', { method: 'POST', body: { email, password } })
}

export function login(email: string, password: string): Promise<User> {
  return request<User>('/api/v1/auth/login', { method: 'POST', body: { email, password } })
}

export function logout(): Promise<void> {
  return request<void>('/api/v1/auth/logout', { method: 'POST' })
}

export function me(): Promise<User> {
  return request<User>('/api/v1/auth/me')
}

export function sendFeedback(queryId: number, helpful: boolean, comment?: string): Promise<void> {
  return request<void>('/api/v1/feedback', {
    method: 'POST',
    body: comment ? { query_id: queryId, helpful, comment } : { query_id: queryId, helpful },
  })
}

export function clearFeedback(queryId: number): Promise<void> {
  return request<void>('/api/v1/feedback', { method: 'POST', body: { query_id: queryId, helpful: null } })
}

export async function historyList(): Promise<HistoryItem[]> {
  const response = await request<HistoryResponse>('/api/v1/history')
  return response.items
}
