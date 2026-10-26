import { useState } from 'react'
import { clearFeedback, sendFeedback } from '@/api/endpoints'

type Vote = boolean | null

async function attempt(action: () => Promise<void>): Promise<boolean> {
  try {
    await action()
    return true
  } catch {
    return false
  }
}

async function deliver(action: () => Promise<void>): Promise<void> {
  if (await attempt(action)) return
  await attempt(action)
}

export function Feedback({ queryId, prompt = 'Ответ помог?' }: { queryId: number; prompt?: string }) {
  const [vote, setVote] = useState<Vote>(null)
  const [comment, setComment] = useState('')
  const [commentSent, setCommentSent] = useState(false)

  const choose = (next: boolean) => {
    if (vote === next) {
      setVote(null)
      setComment('')
      setCommentSent(false)
      void deliver(() => clearFeedback(queryId))
      return
    }

    setVote(next)
    setCommentSent(false)
    void deliver(() => sendFeedback(queryId, next))
  }

  const submitComment = () => {
    const text = comment.trim()
    if (text === '') return
    setCommentSent(true)
    void deliver(() => sendFeedback(queryId, false, text))
  }

  return (
    <div className="mt-3 border-t border-line pt-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">{prompt}</span>
        <VoteButton active={vote === true} onClick={() => choose(true)}>
          Помогло
        </VoteButton>
        <VoteButton active={vote === false} onClick={() => choose(false)}>
          Не помогло
        </VoteButton>
      </div>

      {vote === false && (
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-start">
          <label className="sr-only" htmlFor={`feedback-${queryId}`}>
            Что не так
          </label>
          <textarea
            id={`feedback-${queryId}`}
            rows={2}
            value={comment}
            placeholder="Что не так? Необязательно."
            onChange={(event) => {
              setComment(event.target.value)
              setCommentSent(false)
            }}
            className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={submitComment}
            disabled={comment.trim() === '' || commentSent}
            className="shrink-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink disabled:opacity-50"
          >
            {commentSent ? 'Отправлено' : 'Отправить'}
          </button>
        </div>
      )}
    </div>
  )
}

function VoteButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        active ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface text-muted hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
