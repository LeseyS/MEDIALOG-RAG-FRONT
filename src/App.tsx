import { useAuth } from '@/features/auth/AuthContext'
import { AuthScreen } from '@/features/auth/AuthScreen'
import { ChatPage } from '@/features/chat/ChatPage'

export function App() {
  const auth = useAuth()

  if (auth.loading) {
    return (
      <main className="flex min-h-full items-center justify-center">
        <p className="text-sm text-muted">Проверяю сессию…</p>
      </main>
    )
  }

  if (auth.failed) {
    return (
      <main className="flex min-h-full items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
          <h1 className="text-base font-semibold">Сервис не отвечает</h1>
          <p className="mt-2 text-sm text-muted">
            Не удалось проверить сессию. Проверьте сеть или сообщите администратору сервиса.
          </p>
          <button type="button" onClick={auth.retry} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-on-primary">
            Повторить
          </button>
        </div>
      </main>
    )
  }

  return auth.user ? <ChatPage /> : <AuthScreen />
}
