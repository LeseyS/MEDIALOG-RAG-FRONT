import { useEffect, useState, useSyncExternalStore } from 'react'
import { effectiveTheme, oppositeTheme } from '@/lib/theme'
import type { Theme } from '@/lib/theme'

const darkQuery = '(prefers-color-scheme: dark)'

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(darkQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function prefersDark(): boolean {
  return window.matchMedia(darkQuery).matches
}

export function ThemeToggle() {
  const [chosen, setChosen] = useState<Theme | null>(null)
  const systemDark = useSyncExternalStore(subscribe, prefersDark, () => false)
  const theme = effectiveTheme(chosen, systemDark)

  useEffect(() => {
    if (chosen) document.documentElement.dataset.theme = chosen
  }, [chosen])

  const next = oppositeTheme(theme)

  return (
    <button
      type="button"
      onClick={() => setChosen(next)}
      aria-label={next === 'dark' ? 'Тёмная тема' : 'Светлая тема'}
      title={next === 'dark' ? 'Тёмная тема' : 'Светлая тема'}
      className="flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-raised hover:text-ink"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        {theme === 'dark' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </>
        ) : (
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        )}
      </svg>
    </button>
  )
}
