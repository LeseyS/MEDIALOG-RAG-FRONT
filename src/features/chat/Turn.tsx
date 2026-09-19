import { memo, useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { answerQuestion, searchSections } from '@/api/endpoints'
import type { AnswerResponse, SectionResponse } from '@/api/types'
import { viewAnswer } from '@/lib/answer'
import { inlineAnswerImages } from '@/lib/images'
import { humanMessage } from '@/lib/errors'
import { Markdown } from '@/components/Markdown'
import { Notice } from '@/components/Notice'
import { Waiting } from '@/components/Waiting'
import { Feedback } from './Feedback'
import { SectionList } from './Sections'

export interface TurnState {
  id: string
  query: string
}

export const Turn = memo(function Turn({
  turn,
  onEdit,
}: {
  turn: TurnState
  onEdit: (id: string, query: string) => void
}) {
  const client = useQueryClient()

  const search = useQuery({
    queryKey: ['chat', turn.id, 'search'],
    queryFn: ({ signal }) => searchSections(turn.query, signal),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  const answer = useQuery({
    queryKey: ['chat', turn.id, 'answer'],
    queryFn: ({ signal }) => answerQuestion(turn.query, signal),
    retry: false,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })

  useEffect(() => {
    if (!answer.isFetched) return
    void client.invalidateQueries({ queryKey: ['history'] })
  }, [answer.isFetched, client])

  const retry = () => {
    if (search.isError) void search.refetch()
    void answer.refetch()
  }

  return (
    <article className="flex flex-col gap-3">
      <div className="flex justify-end">
        <p className="max-w-[46rem] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-accent px-4 py-2 text-sm text-white">
          {turn.query}
        </p>
      </div>

      <div className="rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">
        {answer.isSuccess ? (
          <Answered
            response={answer.data}
            queryId={answer.data.query_id ?? search.data?.query_id}
          />
        ) : answer.isError ? (
          <Failed message={humanMessage(answer.error)} onRetry={retry} onEdit={() => onEdit(turn.id, turn.query)} />
        ) : (
          <Pending sections={search.data?.sections ?? []} />
        )}
      </div>
    </article>
  )
})

function Answered({ response, queryId }: { response: AnswerResponse; queryId?: number }) {
  const view = useMemo(() => viewAnswer(response), [response])
  const text = useMemo(() => (view.kind === 'answer' ? inlineAnswerImages(view.text, view.images) : ''), [view])

  if (view.kind === 'nothing') {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">В справке ничего не нашлось.</p>
        <p className="text-sm text-muted">
          Попробуйте переформулировать: назовите модуль, пункт меню или кнопку так, как они подписаны в программе.
        </p>
      </div>
    )
  }

  if (view.kind === 'sections') {
    return (
      <div className="flex flex-col gap-1">
        {view.notice && <Notice tone="warn">{view.notice}</Notice>}
        <SectionList sections={view.sections} title="Подходящие разделы справки" />
        {queryId !== undefined && <Feedback queryId={queryId} />}
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <Markdown images={view.images}>{text}</Markdown>
      <SectionList sections={view.sections} title="Источники" />
      {queryId !== undefined && <Feedback queryId={queryId} />}
    </div>
  )
}

function Pending({ sections }: { sections: SectionResponse[] }) {
  return (
    <div className="flex flex-col gap-3">
      {sections.length > 0 && <SectionList sections={sections} title="Что нашлось" />}
      <Waiting label={sections.length > 0 ? 'Читаю разделы справки' : 'Ищу разделы справки'} />
    </div>
  )
}

function Failed({
  message,
  onRetry,
  onEdit,
}: {
  message: string
  onRetry: () => void
  onEdit: () => void
}) {
  return (
    <Notice
      tone="danger"
      action={
        <span className="flex gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-danger/30 px-3 py-1 text-sm text-danger"
          >
            Повторить
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg border border-line px-3 py-1 text-sm text-ink"
          >
            Изменить вопрос
          </button>
        </span>
      }
    >
      {message}
    </Notice>
  )
}
