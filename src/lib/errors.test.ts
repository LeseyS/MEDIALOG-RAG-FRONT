import { describe, expect, it } from 'vitest'
import { ApiError, NetworkError } from '@/api/client'
import { humanMessage, isUnauthorized } from './errors'

describe('humanMessage', () => {
  const cases: Array<{ name: string; error: unknown; expected: string }> = [
    { name: 'known code', error: new ApiError(400, 'empty query'), expected: 'Вопрос пустой — напишите, что нужно найти.' },
    {
      name: 'database failure',
      error: new ApiError(500, 'search failed'),
      expected: 'Справочная база недоступна. Сообщите администратору.',
    },
    {
      name: 'unknown code falls back to status',
      error: new ApiError(503, 'something new'),
      expected: 'Сервис недоступен. Сообщите администратору.',
    },
    {
      name: 'unknown code and status fall back to generic text',
      error: new ApiError(418, 'i am a teapot'),
      expected: 'Что-то пошло не так. Попробуйте ещё раз.',
    },
    {
      name: 'network failure',
      error: new NetworkError(),
      expected: 'Нет связи с сервером. Проверьте сеть и повторите.',
    },
    { name: 'plain error', error: new Error('boom'), expected: 'Что-то пошло не так. Попробуйте ещё раз.' },
  ]

  for (const testCase of cases) {
    it(testCase.name, () => {
      expect(humanMessage(testCase.error)).toBe(testCase.expected)
    })
  }

  it('never leaks the english payload', () => {
    expect(humanMessage(new ApiError(500, 'search failed'))).not.toContain('search failed')
  })
})

describe('isUnauthorized', () => {
  it('detects a closed session', () => {
    expect(isUnauthorized(new ApiError(401, 'unauthorized'))).toBe(true)
    expect(isUnauthorized(new ApiError(403, 'forbidden'))).toBe(false)
    expect(isUnauthorized(new NetworkError())).toBe(false)
  })
})
