import { Notice } from '@/components/Notice'

export function Failed({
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
