import { Component } from 'react'
import type { ReactNode } from 'react'

interface State {
  broken: boolean
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { broken: false }

  static getDerivedStateFromError(): State {
    return { broken: true }
  }

  render() {
    if (!this.state.broken) return this.props.children

    return (
      <main className="flex min-h-full items-center justify-center p-6">
        <div className="max-w-md rounded-xl border border-line bg-surface p-6 text-center">
          <h1 className="text-base font-semibold">Интерфейс не смог отрисовать страницу</h1>
          <p className="mt-2 text-sm text-muted">
            Перезагрузите страницу. Если повторится — сообщите администратору сервиса.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-on-primary"
          >
            Перезагрузить
          </button>
        </div>
      </main>
    )
  }
}
