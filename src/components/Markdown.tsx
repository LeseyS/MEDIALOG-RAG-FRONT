import { createContext, useContext, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ImageResponse } from '@/api/types'
import { Lightbox } from './Lightbox'

interface Pictures {
  byUrl: Map<string, ImageResponse>
  open: (image: ImageResponse) => void
}

const empty: Pictures = { byUrl: new Map(), open: () => undefined }

const PicturesContext = createContext<Pictures>(empty)

function Anchor({ href, children }: { href?: string; children?: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  )
}

function Picture({ src, alt }: { src?: string; alt?: string }) {
  const { byUrl, open } = useContext(PicturesContext)
  const image = src ? byUrl.get(src) : undefined

  if (!image) {
    return src ? <img src={src} alt={alt ?? ''} loading="lazy" /> : null
  }

  if (image.icon) {
    return <img src={image.url} alt="" className="mx-0.5 inline-block h-5 w-auto align-text-bottom" />
  }

  return (
    <button
      type="button"
      onClick={() => open(image)}
      className="my-2 block w-full cursor-zoom-in overflow-hidden rounded-lg border border-line bg-canvas text-left"
    >
      <img src={image.url} alt={image.caption} loading="lazy" className="mx-auto max-h-80 w-auto object-contain" />
      <span className="block border-t border-line bg-surface px-3 py-2 text-xs text-muted">{image.caption}</span>
    </button>
  )
}

function Table({ children }: { children?: React.ReactNode }) {
  return (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  )
}

const components = { a: Anchor, img: Picture, table: Table }

export function Markdown({ children, images }: { children: string; images?: ImageResponse[] }) {
  const [active, setActive] = useState<ImageResponse | null>(null)

  const pictures = useMemo(
    () => (images && images.length > 0 ? { byUrl: new Map(images.map((image) => [image.url, image])), open: setActive } : empty),
    [images],
  )

  return (
    <PicturesContext value={pictures}>
      <div className="prose-help">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components} skipHtml>
          {children}
        </ReactMarkdown>
      </div>
      {active && <Lightbox image={active} onClose={() => setActive(null)} />}
    </PicturesContext>
  )
}
