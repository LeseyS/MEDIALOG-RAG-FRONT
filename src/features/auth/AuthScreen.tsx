import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login } from '@/api/endpoints'
import { Field } from '@/components/Field'
import { humanMessage } from '@/lib/errors'
import { authKey } from './keys'

export function AuthScreen() {
  const client = useQueryClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const entering = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: (user) => {
      client.setQueryData(authKey, user)
    },
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    entering.mutate()
  }

  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6">
        <h1 className="flex items-center gap-2 text-lg font-semibold">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          Медиалог
        </h1>
        <p className="mt-1 text-sm text-muted">Войдите корпоративной почтой.</p>

        <form className="mt-5 flex flex-col gap-3" onSubmit={submit}>
          <Field label="Рабочая почта" type="email" value={email} autoComplete="username" onChange={setEmail} />
          <Field label="Пароль" type="password" value={password} autoComplete="current-password" onChange={setPassword} />

          {entering.isError && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
              {humanMessage(entering.error)}
            </p>
          )}

          <button
            type="submit"
            disabled={entering.isPending}
            className="mt-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-on-primary disabled:opacity-60"
          >
            {entering.isPending ? 'Минуту…' : 'Войти'}
          </button>
        </form>

        <p className="mt-4 border-t border-line pt-4 text-xs text-muted">
          Учётную запись выдаёт администратор сервиса — к нему же, если забыли пароль.
        </p>
      </div>
    </main>
  )
}
