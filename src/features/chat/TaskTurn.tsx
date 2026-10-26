import { memo, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchTasks } from '@/api/endpoints'
import type { Source, TaskSearchResponse } from '@/api/types'
import { humanMessage } from '@/lib/errors'
import { viewTasks } from '@/lib/tasks'
import { Notice } from '@/components/Notice'
import { Waiting } from '@/components/Waiting'
import { Feedback } from './Feedback'
import { Failed } from './Failed'
import { TaskList } from './Tasks'
import type { TurnState } from './Turn'

export const TaskTurn = memo(function TaskTurn({
  turn,
  onEdit,
}: {
  turn: TurnState
  onEdit: (id: string, query: string, source: Source) => void
}) {
  const search = useQuery({
    queryKey: ['chat', turn.id, 'tasks'],
    queryFn: ({ signal }) => searchTasks(turn.query, signal),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  return (
    <article className="flex flex-col gap-3">
      <div className="flex flex-col items-end gap-1">
        <span className="text-xs text-muted">Поиск по задачам Планфикса</span>
        <p className="max-w-[46rem] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-accent px-4 py-2 text-sm text-white">
          {turn.query}
        </p>
      </div>

      <div className="rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">
        {search.isSuccess ? (
          <Found response={search.data} />
        ) : search.isError ? (
          <Failed
            message={humanMessage(search.error)}
            onRetry={() => void search.refetch()}
            onEdit={() => onEdit(turn.id, turn.query, turn.source)}
          />
        ) : (
          <Waiting label="Ищу похожие задачи" />
        )}
      </div>
    </article>
  )
})

function Found({ response }: { response: TaskSearchResponse }) {
  const view = useMemo(() => viewTasks(response), [response])

  if (view.kind === 'unavailable') {
    return <Notice tone="warn">Поиск по задачам сейчас недоступен. Попробуйте позже или поищите в справке МИС.</Notice>
  }

  if (view.kind === 'nothing') {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Похожих задач не нашлось.</p>
        <p className="text-sm text-muted">
          Опишите проблему иначе: что видит пользователь, в каком модуле или интеграции это происходит.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <TaskList tasks={view.tasks} />
      {response.query_id !== undefined && <Feedback queryId={response.query_id} prompt="Нашлось то, что нужно?" />}
    </div>
  )
}
