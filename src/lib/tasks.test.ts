import { describe, expect, it } from 'vitest'
import type { TaskResponse, TaskSearchResponse } from '@/api/types'
import { formatTaskDate, statusTone, viewTasks } from './tasks'

const task: TaskResponse = {
  task_id: 1,
  title: 'probe task',
  summary: 'probe summary',
  url: 'https://example.planfix.ru/task/1',
  status: 'выполнена',
  keywords: ['probe'],
  created_at: '2026-01-02T03:04:05Z',
  score: 0.6,
}

describe('viewTasks', () => {
  const cases: { name: string; response: TaskSearchResponse; kind: string }[] = [
    { name: 'degraded search is unavailable even with tasks', response: { degraded: true, tasks: [task] }, kind: 'unavailable' },
    { name: 'empty list means nothing found', response: { degraded: false, tasks: [] }, kind: 'nothing' },
    { name: 'tasks are shown as they came', response: { degraded: false, tasks: [task] }, kind: 'tasks' },
  ]

  it.each(cases)('$name', ({ response, kind }) => {
    expect(viewTasks(response).kind).toBe(kind)
  })
})

describe('formatTaskDate', () => {
  const cases = [
    { name: 'iso date becomes a russian date', value: '2026-01-15T10:00:00Z', want: '15 января 2026 г.' },
    { name: 'missing date is empty', value: undefined, want: '' },
    { name: 'broken date is empty', value: 'not a date', want: '' },
  ]

  it.each(cases)('$name', ({ value, want }) => {
    expect(formatTaskDate(value)).toBe(want)
  })
})

describe('statusTone', () => {
  const cases = [
    { name: 'done status', status: 'выполнена', want: 'done' },
    { name: 'status is matched case-insensitively', status: ' В работе ', want: 'active' },
    { name: 'unknown status', status: 'отложена', want: 'other' },
  ]

  it.each(cases)('$name', ({ status, want }) => {
    expect(statusTone(status)).toBe(want)
  })
})
