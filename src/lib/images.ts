import type { ImageResponse } from '@/api/types'

const answerMarker = /\[рисунок\s+(\d+)(?::[^\]]*)?\]/gi
const sectionMarker = /\[Рисунок:\s*([^\s\]]+)(?:\s*—\s*([^\]]*))?\]/gi

function tidy(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .trim()
}

export function inlineAnswerImages(text: string, images: ImageResponse[]): string {
  const byId = new Map(images.map((image) => [image.id, image]))

  return tidy(
    text.replace(answerMarker, (_match, id: string) => {
      const image = byId.get(Number(id))
      return image ? `![](${image.url})` : ''
    }),
  )
}

export function inlineSectionImages(markdown: string, images: ImageResponse[]): string {
  const byFile = new Map(images.map((image) => [image.file, image]))

  return tidy(
    markdown.replace(sectionMarker, (_match, file: string) => {
      const image = byFile.get(file)
      return image ? `![](${image.url})` : ''
    }),
  )
}
