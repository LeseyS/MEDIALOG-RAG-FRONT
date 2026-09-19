type Tone = 'info' | 'warn' | 'danger'

const tones: Record<Tone, string> = {
  info: 'bg-accent-soft text-ink border-accent/20',
  warn: 'bg-warn-soft text-warn border-warn/25',
  danger: 'bg-danger-soft text-danger border-danger/25',
}

export function Notice({
  tone = 'info',
  children,
  action,
}: {
  tone?: Tone
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2 text-sm ${tones[tone]}`}>
      <span className="flex-1">{children}</span>
      {action}
    </div>
  )
}
