import { useQuery } from '@tanstack/react-query'
import { historyList } from '@/api/endpoints'
import { humanMessage } from '@/lib/errors'
import type { HistoryItem } from '@/api/types'

function when(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function HistorySidebar({
  open,
  activeId,
  onPick,
  onClose,
}: {
  open: boolean
  activeId: number | null
  onPick: (item: HistoryItem) => void
  onClose: () => void
}) {
  const history = useQuery({ queryKey: ['history'], queryFn: historyList, retry: false })

  return (
    <aside
      className={`${
        open ? 'flex' : 'hidden'
      } absolute inset-y-0 left-0 z-30 w-72 flex-col border-r border-line bg-surface md:relative md:flex`}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="text-sm font-semibold">История</h2>
        <button type="button" className="text-sm text-muted md:hidden" onClick={onClose}>
          Закрыть
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {history.isPending && <p className="px-2 py-1 text-sm text-muted">Загружаю…</p>}

        {history.isError && (
          <p className="px-2 py-1 text-sm text-muted">{humanMessage(history.error)}</p>
        )}

        {history.isSuccess && history.data.length === 0 && (
          <p className="px-2 py-1 text-sm text-muted">Здесь появятся ваши прошлые вопросы.</p>
        )}

        {history.isSuccess && (
          <ul className="flex flex-col gap-1">
            {history.data.map((item) => (
              <li key={item.query_id}>
                <button
                  type="button"
                  onClick={() => onPick(item)}
                  className={`w-full rounded-lg px-2 py-2 text-left text-sm ${
                    activeId === item.query_id ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-canvas'
                  }`}
                >
                  <span className="line-clamp-2 block">{item.query}</span>
                  <span className="mt-0.5 block text-xs text-muted">{when(item.created_at)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="border-t border-line px-4 py-3 text-xs text-muted">
        История — журнал вопросов, а не разговор. Ответы даются по одному вопросу за раз.
      </p>
    </aside>
  )
}
