import { useEffect, useRef } from 'react'

export function Composer({
  value,
  onChange,
  onSubmit,
  busy,
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  busy: boolean
}) {
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const node = field.current
    if (!node) return
    node.style.height = 'auto'
    node.style.height = `${Math.min(node.scrollHeight, 200)}px`
  }, [value])

  const ready = value.trim() !== '' && !busy

  const keyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    if (ready) onSubmit()
  }

  return (
    <div className="border-t border-line bg-surface px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-end gap-2">
        <label className="sr-only" htmlFor="composer">
          Вопрос по справке
        </label>
        <textarea
          id="composer"
          ref={field}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={keyDown}
          placeholder="Как настроить сетку расписания?"
          className="max-h-52 flex-1 resize-none rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          type="button"
          disabled={!ready}
          onClick={onSubmit}
          className="h-10 shrink-0 rounded-xl bg-accent px-4 text-sm font-medium text-white disabled:opacity-40"
        >
          {busy ? 'Ищу…' : 'Спросить'}
        </button>
      </div>
      <p className="mx-auto mt-2 max-w-3xl text-xs text-muted">
        Enter — отправить, Shift+Enter — перенос строки. Каждый вопрос задаётся заново: ассистент не помнит
        предыдущие.
      </p>
    </div>
  )
}
