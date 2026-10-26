import { useCallback, useEffect, useRef, useState } from 'react'
import { useIsFetching } from '@tanstack/react-query'
import type { Source } from '@/api/types'
import { useAuth } from '@/features/auth/AuthContext'
import { HealthBanner } from '@/components/HealthBanner'
import { ThemeToggle } from '@/components/ThemeToggle'
import { PasswordDialog } from '@/features/auth/PasswordDialog'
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

const heading: Record<Source, string> = {
  help: 'Справка МИС Медиалог',
  tasks: 'Задачи Планфикса',
}

const intro: Record<Source, { title: string; text: string }> = {
  help: {
    title: 'Что нужно сделать в Медиалоге?',
    text: 'Ответ по официальной справке МИС — со скриншотами и ссылками на разделы.',
  },
  tasks: {
    title: 'С какой проблемой столкнулись?',
    text: 'Найдутся задачи Планфикса, где с ней уже разбирались. Только ссылки, без ответа модели.',
  },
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
  const [changingPassword, setChangingPassword] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  const busy = useIsFetching({ queryKey: ['chat'] }) > 0

  useEffect(() => {
    document.title = heading[source]
  }, [source])

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns.length])

  const ask = useCallback(
    (query: string) => {
      const text = query.trim()
      if (text === '' || busy) return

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
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 px-4 py-2">
        <h1 className="flex min-w-0 flex-1 items-center gap-2 truncate text-sm font-semibold">
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          {heading[source]}
        </h1>
        <span className="hidden truncate text-xs text-muted sm:block">{auth.user?.email}</span>
        <ThemeToggle />
        <button
          type="button"
          className="rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink"
          onClick={() => setChangingPassword(true)}
        >
          Пароль
        </button>
        <button
          type="button"
          className="rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-raised hover:text-ink"
          onClick={auth.signOut}
        >
          Выйти
        </button>
      </header>

      <HealthBanner />

      <main className="flex-1 overflow-y-auto px-4">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 py-6">
          {turns.length === 0 ? (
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

      {changingPassword && <PasswordDialog onClose={() => setChangingPassword(false)} />}
    </div>
  )
}

function Empty({ source, onPick }: { source: Source; onPick: (query: string) => void }) {
  return (
    <div className="flex flex-col items-center pt-[12vh] text-center">
      <h2 className="text-2xl font-semibold tracking-tight">{intro[source].title}</h2>
      <p className="mt-2 max-w-md text-sm text-muted">{intro[source].text}</p>
      <ul className="mt-6 flex flex-wrap justify-center gap-2">
        {samples[source].map((sample) => (
          <li key={sample}>
            <button
              type="button"
              onClick={() => onPick(sample)}
              className="rounded-full border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-accent"
            >
              {sample}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
