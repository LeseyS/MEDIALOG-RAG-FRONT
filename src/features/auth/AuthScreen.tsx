import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login, register } from '@/api/endpoints'
import { humanMessage } from '@/lib/errors'
import { authKey } from './keys'

type Mode = 'login' | 'register'

const minPasswordLength = 10

export function AuthScreen() {
  const client = useQueryClient()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const entering = useMutation({
    mutationFn: () => (mode === 'login' ? login(email, password) : register(email, password)),
    onSuccess: (user) => {
      client.setQueryData(authKey, user)
    },
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setLocalError(null)

    if (mode === 'register' && password.length < minPasswordLength) {
      setLocalError(`Пароль короче ${minPasswordLength} символов.`)
      return
    }

    if (mode === 'register' && password !== repeat) {
      setLocalError('Пароли не совпадают.')
      return
    }

    entering.mutate()
  }

  const switchTo = (next: Mode) => {
    setMode(next)
    setLocalError(null)
    setPassword('')
    setRepeat('')
    entering.reset()
  }

  const error = localError ?? (entering.isError ? humanMessage(entering.error) : null)

  return (
    <main className="flex min-h-full items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-6 shadow-sm">
        <h1 className="text-lg font-semibold">Справка Медиалог</h1>
        <p className="mt-1 text-sm text-muted">
          {mode === 'login'
            ? 'Войдите корпоративной почтой.'
            : `Регистрация только с корпоративной почты, пароль от ${minPasswordLength} символов.`}
        </p>

        <form className="mt-5 flex flex-col gap-3" onSubmit={submit}>
          <Field
            label="Рабочая почта"
            type="email"
            value={email}
            autoComplete="username"
            onChange={setEmail}
          />
          <Field
            label="Пароль"
            type="password"
            value={password}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            onChange={setPassword}
          />
          {mode === 'register' && (
            <Field
              label="Пароль ещё раз"
              type="password"
              value={repeat}
              autoComplete="new-password"
              onChange={setRepeat}
            />
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={entering.isPending}
            className="mt-1 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {entering.isPending ? 'Минуту…' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className="mt-4 text-sm text-muted">
          {mode === 'login' ? (
            <>
              Нет учётной записи?{' '}
              <button type="button" className="text-accent hover:underline" onClick={() => switchTo('register')}>
                Зарегистрироваться
              </button>
            </>
          ) : (
            <>
              Уже есть учётная запись?{' '}
              <button type="button" className="text-accent hover:underline" onClick={() => switchTo('login')}>
                Войти
              </button>
            </>
          )}
        </p>

        <p className="mt-4 border-t border-line pt-4 text-xs text-muted">
          Забыли пароль — напишите администратору сервиса, восстановление пароля здесь не предусмотрено.
        </p>
      </div>
    </main>
  )
}

function Field({
  label,
  type,
  value,
  autoComplete,
  onChange,
}: {
  label: string
  type: string
  value: string
  autoComplete: string
  onChange: (value: string) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-muted">{label}</span>
      <input
        required
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-line bg-surface px-3 py-2 text-ink outline-none focus:border-accent"
      />
    </label>
  )
}
