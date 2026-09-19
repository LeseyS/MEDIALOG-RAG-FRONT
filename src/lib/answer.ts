import type { AnswerResponse, ImageResponse, SectionResponse } from '@/api/types'

export type AnswerView =
  | { kind: 'answer'; text: string; sections: SectionResponse[]; images: ImageResponse[] }
  | { kind: 'sections'; notice: string | null; sections: SectionResponse[]; images: ImageResponse[] }
  | { kind: 'nothing' }

const unavailable = 'Ответ сейчас недоступен, вот подходящие разделы справки.'

export function collectImages(sections: SectionResponse[]): ImageResponse[] {
  const seen = new Set<number>()
  const images: ImageResponse[] = []

  for (const section of sections) {
    for (const image of section.images ?? []) {
      if (seen.has(image.id)) continue
      seen.add(image.id)
      images.push(image)
    }
  }

  return images
}

export function viewAnswer(response: AnswerResponse): AnswerView {
  const sections = response.sections ?? []

  if (response.degraded) {
    if (response.reason === 'nothing found' || sections.length === 0) {
      return { kind: 'nothing' }
    }
    if (response.reason === 'llm disabled') {
      return { kind: 'sections', notice: null, sections, images: collectImages(sections) }
    }
    return { kind: 'sections', notice: unavailable, sections, images: collectImages(sections) }
  }

  const text = response.answer?.trim() ?? ''

  if (text === '') {
    if (sections.length === 0) return { kind: 'nothing' }
    return { kind: 'sections', notice: unavailable, sections, images: collectImages(sections) }
  }

  return { kind: 'answer', text, sections, images: collectImages(sections) }
}
