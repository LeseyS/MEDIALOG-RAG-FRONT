import { describe, expect, it } from 'vitest'
import { newPasswordProblem } from './password'

describe('newPasswordProblem', () => {
  const cases = [
    { name: 'valid change', current: 'старый пароль', next: 'новый длинный пароль', repeat: 'новый длинный пароль', ok: true },
    { name: 'too short', current: 'старый пароль', next: 'короткий', repeat: 'короткий', ok: false },
    { name: 'above the bcrypt limit in bytes', current: 'старый пароль', next: 'я'.repeat(40), repeat: 'я'.repeat(40), ok: false },
    { name: 'repeat differs', current: 'старый пароль', next: 'новый длинный пароль', repeat: 'другой длинный пароль', ok: false },
    { name: 'same as current', current: 'старый пароль', next: 'старый пароль', repeat: 'старый пароль', ok: false },
  ]

  it.each(cases)('$name', ({ current, next, repeat, ok }) => {
    expect(newPasswordProblem(current, next, repeat) === null).toBe(ok)
  })
})
