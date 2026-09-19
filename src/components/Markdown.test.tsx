import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Markdown } from './Markdown'
import type { ImageResponse } from '@/api/types'

const caption = 'Рисунок 5.22. Задание сетки расписания'

function image(): ImageResponse {
  return {
    id: 12087,
    url: '/api/v1/images/12087',
    caption,
    file: 'planning_making_09.png',
    icon: false,
  }
}

function Host({ text }: { text: string }) {
  const [draft, setDraft] = useState('')

  return (
    <>
      <label htmlFor="draft">Вопрос</label>
      <input id="draft" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <Markdown images={[image()]}>{text}</Markdown>
    </>
  )
}

describe('Markdown', () => {
  it('keeps image nodes alive while the parent re-renders on every keystroke', async () => {
    const user = userEvent.setup()
    render(<Host text={'Шаг первый.\n\n![](/api/v1/images/12087)'} />)

    const before = screen.getByAltText(caption)

    await user.type(screen.getByLabelText('Вопрос'), 'свысысвыс')

    expect(screen.getByAltText(caption)).toBe(before)
  })

  it('renders a screenshot as a clickable block with its caption', () => {
    render(<Markdown images={[image()]}>{'![](/api/v1/images/12087)'}</Markdown>)

    expect(screen.getByAltText(caption)).toHaveAttribute('src', '/api/v1/images/12087')
    expect(screen.getByRole('button')).toHaveTextContent(caption)
  })

  it('renders an icon inline without a caption and without a button', () => {
    const icon: ImageResponse = { ...image(), id: 286, url: '/api/v1/images/286', caption: '', icon: true }
    render(<Markdown images={[icon]}>{'Нажмите кнопку ![](/api/v1/images/286) на панели.'}</Markdown>)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(document.querySelector('img')).toHaveAttribute('src', '/api/v1/images/286')
  })

  it('wraps a table in its own scroll box so a wide table never squeezes its columns', () => {
    render(<Markdown>{'| Синтаксис функции | Описание |\n|---|---|\n| dbo.fn(@ID) | Длинное описание |'}</Markdown>)

    const table = document.querySelector('table')
    expect(table?.parentElement).toHaveClass('table-scroll')
    expect(screen.getByText('Синтаксис функции')).toBeInTheDocument()
  })

  it('does not render raw html from the model', () => {
    render(<Markdown>{'<script>alert(1)</script>\n\n<b>жирный</b> текст'}</Markdown>)

    expect(document.querySelector('script')).toBeNull()
    expect(document.querySelector('b')).toBeNull()
  })
})
