import { useState } from 'react'
import type { TaskResponse } from '@/api/types'
import { formatTaskDate, statusTone } from '@/lib/tasks'

const toneClass: Record<ReturnType<typeof statusTone>, string> = {
  done: 'border-good/25 text-good',
  active: 'border-accent/25 bg-accent-soft text-accent',
  other: 'border-line text-muted',
}

export function TaskList({ tasks }: { tasks: TaskResponse[] }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Похожие задачи Планфикса</h3>
      <ol className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li key={task.task_id}>
            <TaskCard task={task} />
          </li>
        ))}
      </ol>
    </section>
  )
}

function TaskCard({ task }: { task: TaskResponse }) {
  const [open, setOpen] = useState(false)
  const created = formatTaskDate(task.created_at)
  const active = formatTaskDate(task.last_activity_at)

  return (
    <article className="rounded-lg border border-line bg-surface">
      <div className="flex flex-col gap-1 px-3 py-2">
        <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
          <h4 className="min-w-0 flex-1 text-sm font-semibold text-ink">
            <a className="hover:text-accent hover:underline" href={task.url} target="_blank" rel="noreferrer noopener">
              {task.title}
            </a>
          </h4>
          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${toneClass[statusTone(task.status)]}`}>
            {task.status}
          </span>
        </div>
        <p className="text-xs text-muted">
          Задача №{task.task_id}
          {created && ` · создана ${created}`}
          {active && ` · последняя активность ${active}`}
        </p>
        {task.keywords.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-1">
            {task.keywords.map((keyword) => (
              <li key={keyword} className="rounded-full bg-canvas px-2 py-0.5 text-xs text-muted">
                {keyword}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-1 flex gap-3 text-xs">
          <a className="text-accent hover:underline" href={task.url} target="_blank" rel="noreferrer noopener">
            Открыть в Планфиксе
          </a>
          <button
            type="button"
            className="text-accent hover:underline"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Свернуть' : 'Показать пересказ'}
          </button>
        </div>
      </div>
      {open && <p className="whitespace-pre-wrap border-t border-line px-3 py-3 text-sm text-ink">{task.summary}</p>}
    </article>
  )
}
