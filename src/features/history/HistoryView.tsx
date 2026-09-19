import type { HistoryItem } from '@/api/types'
import { inlineAnswerImages } from '@/lib/images'
import { Markdown } from '@/components/Markdown'
import { Notice } from '@/components/Notice'

export function HistoryView({ item, onAskAgain }: { item: HistoryItem; onAskAgain: (query: string) => void }) {
  const answer = item.answer?.trim() ?? ''

  return (
    <article className="flex flex-col gap-3">
      <div className="flex justify-end">
        <p className="max-w-[46rem] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-accent px-4 py-2 text-sm text-white">
          {item.query}
        </p>
      </div>

      <div className="rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">
        {answer !== '' ? (
          <Markdown>{inlineAnswerImages(answer, [])}</Markdown>
        ) : (
          <Notice
            action={
              <button
                type="button"
                onClick={() => onAskAgain(item.query)}
                className="shrink-0 rounded-lg border border-accent/30 px-3 py-1 text-sm text-accent"
              >
                Спросить снова
              </button>
            }
          >
            Текст ответа не сохранён — сервис хранит только сам вопрос.
          </Notice>
        )}
      </div>
    </article>
  )
}
