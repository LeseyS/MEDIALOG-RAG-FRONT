import type { TaskResponse, TaskSearchResponse } from '@/api/types'

export type TasksView =
  | { kind: 'unavailable' }
  | { kind: 'nothing' }
  | { kind: 'tasks'; tasks: TaskResponse[] }

export function viewTasks(response: TaskSearchResponse): TasksView {
  if (response.degraded) return { kind: 'unavailable' }
  if (response.tasks.length === 0) return { kind: 'nothing' }
  return { kind: 'tasks', tasks: response.tasks }
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export function formatTaskDate(value?: string): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormat.format(date)
}

export function statusTone(status: string): 'done' | 'active' | 'other' {
  const normalized = status.trim().toLowerCase()
  if (normalized === 'выполнена' || normalized === 'завершена') return 'done'
  if (normalized === 'в работе' || normalized === 'новая') return 'active'
  return 'other'
}
