import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ApiError } from '@/api/client'
import { changePassword } from '@/api/endpoints'
import { Field } from '@/components/Field'
import { humanMessage } from '@/lib/errors'
import { newPasswordProblem } from '@/lib/password'

export function PasswordDialog({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [problem, setProblem] = useState<string | null>(null)

  const changing = useMutation({ mutationFn: () => changePassword(current, next) })

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const found = newPasswordProblem(current, next, repeat)
    setProblem(found)
    if (found === null) changing.mutate()
  }

  const error = problem ?? (changing.isError ? changeMessage(changing.error) : null)

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-title"
        className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="password-title" className="text-base font-semibold">
          Сменить пароль
        </h2>

        {changing.isSuccess ? (
          <div className="mt-4 flex flex-col gap-4">
            <p className="text-sm text-muted">Пароль изменён. На других устройствах нужно войти заново.</p>
            <button type="button" onClick={onClose} className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-on-primary">
              Готово
            </button>
          </div>
        ) : (
          <form className="mt-4 flex flex-col gap-3" onSubmit={submit}>
            <Field label="Текущий пароль" type="password" value={current} autoComplete="current-password" onChange={setCurrent} />
            <Field label="Новый пароль" type="password" value={next} autoComplete="new-password" onChange={setNext} />
            <Field label="Новый пароль ещё раз" type="password" value={repeat} autoComplete="new-password" onChange={setRepeat} />

            {error && (
              <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <div className="mt-1 flex gap-2">
              <button
                type="submit"
                disabled={changing.isPending}
                className="flex-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-on-primary disabled:opacity-60"
              >
                {changing.isPending ? 'Минуту…' : 'Сменить'}
              </button>
              <button type="button" onClick={onClose} className="rounded-lg border border-line px-3 py-2 text-sm text-muted hover:text-ink">
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function changeMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === 'invalid credentials') return 'Текущий пароль неверный.'
  return humanMessage(error)
}
