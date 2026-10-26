import { describe, expect, it } from 'vitest'
import { effectiveTheme, oppositeTheme } from './theme'

describe('effectiveTheme', () => {
  const cases = [
    { name: 'system dark without a choice', chosen: null, prefersDark: true, want: 'dark' },
    { name: 'system light without a choice', chosen: null, prefersDark: false, want: 'light' },
    { name: 'choice beats a dark system', chosen: 'light' as const, prefersDark: true, want: 'light' },
    { name: 'choice beats a light system', chosen: 'dark' as const, prefersDark: false, want: 'dark' },
  ]

  it.each(cases)('$name', ({ chosen, prefersDark, want }) => {
    expect(effectiveTheme(chosen, prefersDark)).toBe(want)
  })
})

describe('oppositeTheme', () => {
  it.each([
    { from: 'dark' as const, want: 'light' },
    { from: 'light' as const, want: 'dark' },
  ])('$from becomes $want', ({ from, want }) => {
    expect(oppositeTheme(from)).toBe(want)
  })
})
