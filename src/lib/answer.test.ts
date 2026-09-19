import { describe, expect, it } from 'vitest'
import { collectImages, viewAnswer } from './answer'
import type { AnswerResponse, SectionResponse } from '@/api/types'

function section(key: string, imageIds: number[] = []): SectionResponse {
  return {
    key,
    title: `Раздел ${key}`,
    breadcrumbs: ['МОДУЛЬ "РАСПИСАНИЕ"', 'НАСТРОЙКИ РАСПИСАНИЯ'],
    markdown: '# Раздел',
    chm_link: `ms-its:MEDIALOG.chm::/${key}.htm`,
    score: 0.0164,
    images: imageIds.map((id) => ({
      id,
      url: `/api/v1/images/${id}`,
      caption: `Рисунок ${id}`,
      file: `planning_${id}.png`,
      icon: false,
    })),
  }
}

function response(overrides: Partial<AnswerResponse>): AnswerResponse {
  return { answer: '', degraded: false, sections: [], ...overrides }
}

describe('viewAnswer', () => {
  const cases: Array<{ name: string; input: AnswerResponse; kind: string; notice: string | null }> = [
    {
      name: 'answer with sections',
      input: response({ answer: 'Откройте **Расписание**.', sections: [section('a')] }),
      kind: 'answer',
      notice: null,
    },
    {
      name: 'answer without images',
      input: response({ answer: 'Текст ответа', sections: [section('a')] }),
      kind: 'answer',
      notice: null,
    },
    {
      name: 'degraded by disabled llm',
      input: response({ degraded: true, reason: 'llm disabled', sections: [section('a')] }),
      kind: 'sections',
      notice: null,
    },
    {
      name: 'degraded by unavailable llm',
      input: response({ degraded: true, reason: 'llm unavailable', sections: [section('a')] }),
      kind: 'sections',
      notice: 'Ответ сейчас недоступен, вот подходящие разделы справки.',
    },
    {
      name: 'degraded with nothing found',
      input: response({ degraded: true, reason: 'nothing found' }),
      kind: 'nothing',
      notice: null,
    },
    {
      name: 'degraded without reason falls back to unavailable',
      input: response({ degraded: true, sections: [section('a')] }),
      kind: 'sections',
      notice: 'Ответ сейчас недоступен, вот подходящие разделы справки.',
    },
    {
      name: 'degraded without sections is nothing found',
      input: response({ degraded: true, reason: 'llm unavailable', sections: [] }),
      kind: 'nothing',
      notice: null,
    },
    {
      name: 'empty answer with sections keeps sections',
      input: response({ answer: '   ', sections: [section('a')] }),
      kind: 'sections',
      notice: 'Ответ сейчас недоступен, вот подходящие разделы справки.',
    },
    {
      name: 'empty answer without sections is nothing found',
      input: response({ answer: '' }),
      kind: 'nothing',
      notice: null,
    },
    {
      name: 'refusal text is a normal answer',
      input: response({ answer: 'В справке нет информации о настройке принтера.', sections: [section('a')] }),
      kind: 'answer',
      notice: null,
    },
  ]

  for (const testCase of cases) {
    it(testCase.name, () => {
      const view = viewAnswer(testCase.input)
      expect(view.kind).toBe(testCase.kind)
      if (view.kind === 'sections') {
        expect(view.notice).toBe(testCase.notice)
      }
      if (view.kind === 'answer') {
        expect(view.text).toBe(testCase.input.answer.trim())
      }
    })
  }

  it('keeps section order untouched', () => {
    const view = viewAnswer(response({ answer: 'текст', sections: [section('c'), section('a'), section('b')] }))
    expect(view.kind).toBe('answer')
    if (view.kind !== 'answer') return
    expect(view.sections.map((item) => item.key)).toEqual(['c', 'a', 'b'])
  })
})

describe('collectImages', () => {
  it('returns an empty list when sections carry no images', () => {
    expect(collectImages([section('a'), section('b')])).toEqual([])
  })

  it('keeps first occurrence order and drops duplicates', () => {
    const images = collectImages([section('a', [12087, 12088]), section('b', [12088, 12090])])
    expect(images.map((image) => image.id)).toEqual([12087, 12088, 12090])
  })
})
