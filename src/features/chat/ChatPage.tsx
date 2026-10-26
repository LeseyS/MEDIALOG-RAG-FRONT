import { useCallback, useEffect, useRef, useState } from 'react'
import { useIsFetching } from '@tanstack/react-query'
import type { HistoryItem, Source } from '@/api/types'
import { useAuth } from '@/features/auth/AuthContext'
import { HistorySidebar } from '@/features/history/HistorySidebar'
import { HistoryView } from '@/features/history/HistoryView'
import { HealthBanner } from '@/components/HealthBanner'
import { Composer } from './Composer'
import { TaskTurn } from './TaskTurn'
import { Turn } from './Turn'
import type { TurnState } from './Turn'

const samples: Record<Source, string[]> = {
  help: ['как настроить сетку расписания', 'как добавить нового пациента', 'как выгрузить счета в ОМС'],
  tasks: [
    'пациенту не приходит смс с кодом при прикреплении',
    'в личном кабинете висят старые услуги',
    'для процедуры формируется пустой pdf',
  ],
}

let counter = 0

function nextTurnId(): string {
  counter += 1
  return `turn-${counter}`
}

export function ChatPage() {
  const auth = useAuth()
  const [turns, setTurns] = useState<TurnState[]>([])
  const [draft, setDraft] = useState('')
  const [source, setSource] = useState<Source>('help')
  const [viewing, setViewing] = useState<HistoryItem | null>(null)
  const [sidebar, setSidebar] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  const busy = useIsFetching({ queryKey: ['chat'] }) > 0

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns.length, viewing])

  const ask = useCallback(
    (query: string) => {
      const text = query.trim()
      if (text === '' || busy) return

      setViewing(null)
      setTurns((current) => [...current, { id: nextTurnId(), query: text, source }])
      setDraft('')
    },
    [busy, source],
  )

  const edit = useCallback((id: string, query: string, from: Source) => {
    setTurns((current) => current.filter((turn) => turn.id !== id))
    setSource(from)
    setDraft(query)
  }, [])

  return (
    <div className="relative flex h-full overflow-hidden">
      <HistorySidebar
        open={sidebar}
        activeId={viewing?.query_id ?? null}
        onPick={(item) => {
          setViewing(item)
          setSidebar(false)
        }}
        onClose={() => setSidebar(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
          <button
            type="button"
            className="rounded-lg border border-line px-2 py-1 text-sm md:hidden"
            onClick={() => setSidebar(true)}
          >
            История
          </button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-semibold">Справка Медиалог</h1>
          <span className="hidden truncate text-sm text-muted sm:block">{auth.user?.email}</span>
          <button type="button" className="text-sm text-accent hover:underline" onClick={auth.signOut}>
            Выйти
          </button>
        </header>

        <HealthBanner />

        <main className="flex-1 overflow-y-auto px-4 py-4">
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {viewing ? (
              <>
                <p className="text-xs uppercase tracking-wide text-muted">Из истории</p>
                <HistoryView item={viewing} onAskAgain={ask} />
              </>
            ) : turns.length === 0 ? (
              <Empty source={source} onPick={ask} />
            ) : (
              turns.map((turn) =>
                turn.source === 'tasks' ? (
                  <TaskTurn key={turn.id} turn={turn} onEdit={edit} />
                ) : (
                  <Turn key={turn.id} turn={turn} onEdit={edit} />
                ),
              )
            )}
            <div ref={bottom} />
          </div>
        </main>

        <Composer
          value={draft}
          onChange={setDraft}
          onSubmit={() => ask(draft)}
          busy={busy}
          source={source}
          onSourceChange={setSource}
        />
      </div>

      {sidebar && (
        <button
          type="button"
          aria-label="Закрыть историю"
          className="absolute inset-0 z-20 bg-black/20 md:hidden"
          onClick={() => setSidebar(false)}
        />
      )}
    </div>
  )
}

const intro: Record<Source, { title: string; text: string }> = {
  help: {
    title: 'Спросите, как сделать что-то в Медиалоге',
    text:
      'Ответ собирается по официальной справке МИС: сначала показываются найденные разделы, затем сам ответ ' +
      'со скриншотами и ссылками на источники. Если в справке ответа нет, так и будет написано.',
  },
  tasks: {
    title: 'Найдите похожие задачи в Планфиксе',
    text:
      'Опишите проблему своими словами — найдутся задачи, где с ней уже сталкивались. ' +
      'Ответа модели здесь нет: только список задач со ссылками в Планфикс.',
  },
}

function Empty({ source, onPick }: { source: Source; onPick: (query: string) => void }) {
  return (
    <div className="mt-6 rounded-xl border border-line bg-surface p-5">
      <h2 className="text-base font-semibold">{intro[source].title}</h2>
      <p className="mt-1 text-sm text-muted">{intro[source].text}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {samples[source].map((sample) => (
          <li key={sample}>
            <button
              type="button"
              onClick={() => onPick(sample)}
              className="rounded-full border border-line px-3 py-1 text-sm text-ink hover:border-accent hover:text-accent"
            >
              {sample}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
