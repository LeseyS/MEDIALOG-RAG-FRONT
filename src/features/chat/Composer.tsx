import { useEffect, useRef } from 'react'
import type { Source } from '@/api/types'

const sources: { value: Source; label: string; field: string; placeholder: string }[] = [
  { value: 'help', label: 'Справка МИС', field: 'Вопрос по справке', placeholder: 'Спросите, как сделать что-то в Медиалоге' },
  {
    value: 'tasks',
    label: 'Задачи Планфикса',
    field: 'Вопрос по задачам Планфикса',
    placeholder: 'Опишите проблему своими словами',
  },
]

export function Composer({
  value,
  onChange,
  onSubmit,
  busy,
  source,
  onSourceChange,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  busy: boolean
  source: Source
  onSourceChange: (source: Source) => void
}) {
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const node = field.current
    if (!node) return
    node.style.height = 'auto'
    node.style.height = `${Math.min(node.scrollHeight, 200)}px`
  }, [value])

  const ready = value.trim() !== '' && !busy
  const current = sources.find((item) => item.value === source) ?? sources[0]
  const action = busy ? 'Ищу…' : source === 'tasks' ? 'Найти' : 'Спросить'

  const keyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    if (ready) onSubmit()
  }

  return (
    <div className="px-4 pb-4">
      <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-surface transition-colors focus-within:border-accent/50">
        <label className="sr-only" htmlFor="composer">
          {current.field}
        </label>
        <textarea
          id="composer"
          ref={field}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={keyDown}
          placeholder={current.placeholder}
          className="block max-h-52 w-full resize-none bg-transparent px-4 pt-3 pb-1 text-sm outline-none placeholder:text-muted"
        />
        <div className="flex items-center gap-2 px-2 pb-2">
          <div role="radiogroup" aria-label="Где искать" className="flex gap-1">
            {sources.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={item.value === source}
                onClick={() => onSourceChange(item.value)}
                className={`rounded-full px-3 py-1 text-xs transition-colors ${
                  item.value === source ? 'bg-accent-soft text-accent' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!ready}
            onClick={onSubmit}
            aria-label={action}
            title={action}
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary transition-opacity disabled:opacity-25"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
      <p className="mx-auto mt-2 hidden max-w-3xl text-center text-xs text-muted sm:block">
        Enter — отправить, Shift+Enter — новая строка. Каждый вопрос задаётся заново.
      </p>
    </div>
  )
}
