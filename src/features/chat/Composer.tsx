import { useEffect, useRef } from 'react'
import type { Source } from '@/api/types'

const sources: { value: Source; label: string; field: string; placeholder: string }[] = [
  { value: 'help', label: 'Справка МИС', field: 'Вопрос по справке', placeholder: 'Как настроить сетку расписания?' },
  {
    value: 'tasks',
    label: 'Задачи Планфикса',
    field: 'Вопрос по задачам Планфикса',
    placeholder: 'Опишите проблему: пациенту не приходит смс с кодом',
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

  const keyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    if (ready) onSubmit()
  }

  return (
    <div className="border-t border-line bg-surface px-4 py-3">
      <div role="radiogroup" aria-label="Где искать" className="mx-auto mb-2 flex max-w-3xl gap-1">
        {sources.map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={item.value === source}
            onClick={() => onSourceChange(item.value)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
              item.value === source
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mx-auto flex max-w-3xl items-end gap-2">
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
          className="max-h-52 flex-1 resize-none rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          type="button"
          disabled={!ready}
          onClick={onSubmit}
          className="h-10 shrink-0 rounded-xl bg-accent px-4 text-sm font-medium text-white disabled:opacity-40"
        >
          {busy ? 'Ищу…' : source === 'tasks' ? 'Найти' : 'Спросить'}
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-xs text-muted">
        Enter — отправить, Shift+Enter — перенос строки. Каждый вопрос задаётся заново: ассистент не помнит
        предыдущие.
      </p>
    </div>
  )
}
