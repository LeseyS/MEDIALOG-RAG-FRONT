import { describe, expect, it } from 'vitest'
import { inlineAnswerImages, inlineSectionImages } from './images'
import type { ImageResponse } from '@/api/types'

const screenshot: ImageResponse = {
  id: 12087,
  url: '/api/v1/images/12087',
  caption: 'Рисунок 5.22. Задание сетки расписания',
  file: 'planning_making_09.png',
  icon: false,
}

const icon: ImageResponse = {
  id: 286,
  url: '/api/v1/images/286',
  caption: '',
  file: 'log_icon.png',
  icon: true,
}

describe('inlineAnswerImages', () => {
  const cases: Array<{ name: string; input: string; expected: string }> = [
    {
      name: 'marker on its own line becomes an image',
      input: '3. Нажмите Настроить сетку.\n\n[рисунок 12087]',
      expected: '3. Нажмите Настроить сетку.\n\n![](/api/v1/images/12087)',
    },
    {
      name: 'marker at the end of a step stays in place',
      input: '3. Нажмите Настроить сетку [рисунок 12087]',
      expected: '3. Нажмите Настроить сетку ![](/api/v1/images/12087)',
    },
    {
      name: 'marker with a caption tail is still matched',
      input: '[рисунок 12087: Рисунок 5.22. Задание сетки расписания]',
      expected: '![](/api/v1/images/12087)',
    },
    {
      name: 'unknown number is cut out, not shown as text',
      input: 'Откройте расписание [рисунок 99999] и сохраните.',
      expected: 'Откройте расписание и сохраните.',
    },
    {
      name: 'every marker is replaced, not only the first',
      input: '[рисунок 12087] и ещё раз [рисунок 12087]',
      expected: '![](/api/v1/images/12087) и ещё раз ![](/api/v1/images/12087)',
    },
    {
      name: 'text without markers is untouched',
      input: 'Сетка расписания настраивается в модуле **Расписание**.',
      expected: 'Сетка расписания настраивается в модуле **Расписание**.',
    },
    {
      name: 'markers are dropped when the answer carries no images at all',
      input: 'Шаг первый.\n\n[рисунок 12087]',
      expected: 'Шаг первый.',
    },
  ]

  for (const testCase of cases) {
    it(testCase.name, () => {
      const images = testCase.name.includes('no images at all') ? [] : [screenshot, icon]
      expect(inlineAnswerImages(testCase.input, images)).toBe(testCase.expected)
    })
  }
})

describe('inlineSectionImages', () => {
  const cases: Array<{ name: string; input: string; expected: string }> = [
    {
      name: 'named file with a caption becomes an image',
      input: '[Рисунок: planning_making_09.png — Рисунок 5.22. Задание сетки расписания]',
      expected: '![](/api/v1/images/12087)',
    },
    {
      name: 'icon keeps its place inside the sentence',
      input: 'Нажмите кнопку [Рисунок: log_icon.png] и откройте окно.',
      expected: 'Нажмите кнопку ![](/api/v1/images/286) и откройте окно.',
    },
    {
      name: 'file without a matching image is cut out',
      input: 'Нажмите кнопку [Рисунок: missing.png — подпись] и сохраните.',
      expected: 'Нажмите кнопку и сохраните.',
    },
    {
      name: 'plain section text is untouched',
      input: '# Настройка сетки расписания\n\nСетка задаёт длительность приёма.',
      expected: '# Настройка сетки расписания\n\nСетка задаёт длительность приёма.',
    },
  ]

  for (const testCase of cases) {
    it(testCase.name, () => {
      expect(inlineSectionImages(testCase.input, [screenshot, icon])).toBe(testCase.expected)
    })
  }
})
