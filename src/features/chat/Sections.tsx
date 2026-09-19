import { useState } from 'react'
import type { SectionResponse } from '@/api/types'
import { inlineSectionImages } from '@/lib/images'
import { Markdown } from '@/components/Markdown'

const isWindows = typeof navigator !== 'undefined' && navigator.userAgent.includes('Windows')

export function SectionList({ sections, title }: { sections: SectionResponse[]; title: string }) {
  if (sections.length === 0) return null

  return (
    <section className="mt-3">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
      <ol className="flex flex-col gap-2">
        {sections.map((section) => (
          <li key={section.key}>
            <SectionCard section={section} />
          </li>
        ))}
      </ol>
    </section>
  )
}

function SectionCard({ section }: { section: SectionResponse }) {
  const [open, setOpen] = useState(false)
  const path = section.breadcrumbs.join(' › ')

  return (
    <article className="rounded-lg border border-line bg-surface">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-1 px-3 py-2">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-semibold text-ink">{section.title}</h4>
          {path && <p className="mt-0.5 truncate text-xs text-muted" title={path}>{path}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs">
          {section.web_link && (
            <a
              className="text-accent hover:underline"
              href={section.web_link}
              target="_blank"
              rel="noreferrer noopener"
            >
              Страница справки
            </a>
          )}
          {isWindows && section.chm_link && (
            <a className="text-accent hover:underline" href={section.chm_link}>
              Открыть в МИС
            </a>
          )}
          <button
            type="button"
            className="text-accent hover:underline"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Свернуть' : 'Показать текст'}
          </button>
        </div>
      </div>
      {open && (
        <div className="max-h-[28rem] overflow-y-auto border-t border-line px-3 py-3">
          <Markdown images={section.images}>{inlineSectionImages(section.markdown, section.images)}</Markdown>
        </div>
      )}
    </article>
  )
}
