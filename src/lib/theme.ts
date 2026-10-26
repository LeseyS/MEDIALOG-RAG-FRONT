export type Theme = 'light' | 'dark'

export function effectiveTheme(chosen: Theme | null, prefersDark: boolean): Theme {
  if (chosen) return chosen
  return prefersDark ? 'dark' : 'light'
}

export function oppositeTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark'
}
