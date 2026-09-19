import { useEffect } from 'react'
import type { ImageResponse } from '@/api/types'

export function Lightbox({ image, onClose }: { image: ImageResponse; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/75 p-4"
      onClick={onClose}
    >
      <img
        src={image.url}
        alt={image.caption}
        className="max-h-[80vh] max-w-full rounded bg-white object-contain"
        onClick={(event) => event.stopPropagation()}
      />
      <p className="max-w-2xl text-center text-sm text-white">{image.caption}</p>
      <button
        type="button"
        className="rounded border border-white/40 px-3 py-1 text-sm text-white"
        onClick={onClose}
      >
        Закрыть (Esc)
      </button>
    </div>
  )
}
