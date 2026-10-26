import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Source } from '@/api/types'
import { Composer } from './Composer'

function setup(value: string, busy = false, source: Source = 'help') {
  const onSubmit = vi.fn()
  const onChange = vi.fn()
  const onSourceChange = vi.fn()
  render(
    <Composer
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
      busy={busy}
      source={source}
      onSourceChange={onSourceChange}
    />,
  )
  return { onSubmit, onChange, onSourceChange }
}

describe('Composer', () => {
  it('sends the question on Enter', async () => {
    const { onSubmit } = setup('как настроить сетку расписания')
    const user = userEvent.setup()

    await user.click(screen.getByLabelText('Вопрос по справке'))
    await user.keyboard('{Enter}')

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('keeps Shift+Enter as a line break', async () => {
    const { onSubmit, onChange } = setup('первая строка')
    const user = userEvent.setup()

    await user.click(screen.getByLabelText('Вопрос по справке'))
    await user.keyboard('{Shift>}{Enter}{/Shift}')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalled()
  })

  it('does not send an empty question', async () => {
    const { onSubmit } = setup('   ')
    const user = userEvent.setup()

    await user.click(screen.getByLabelText('Вопрос по справке'))
    await user.keyboard('{Enter}')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Спросить' })).toBeDisabled()
  })

  it('blocks a repeated send while the answer is on its way', async () => {
    const { onSubmit } = setup('как настроить сетку расписания', true)
    const user = userEvent.setup()

    await user.click(screen.getByLabelText('Вопрос по справке'))
    await user.keyboard('{Enter}{Enter}{Enter}')

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Ищу…' })).toBeDisabled()
  })

  it.each([
    { name: 'switches to planfix tasks', from: 'help' as Source, click: 'Задачи Планфикса', want: 'tasks' },
    { name: 'switches back to the help', from: 'tasks' as Source, click: 'Справка МИС', want: 'help' },
  ])('$name', async ({ from, click, want }) => {
    const { onSourceChange } = setup('', false, from)
    const user = userEvent.setup()

    await user.click(screen.getByRole('radio', { name: click }))

    expect(onSourceChange).toHaveBeenCalledWith(want)
  })

  it.each([
    { name: 'help field is labelled for the help', source: 'help' as Source, label: 'Вопрос по справке' },
    { name: 'tasks field is labelled for planfix', source: 'tasks' as Source, label: 'Вопрос по задачам Планфикса' },
  ])('$name', ({ source, label }) => {
    setup('', false, source)

    expect(screen.getByLabelText(label)).toBeInTheDocument()
    expect(screen.getByRole('radio', { checked: true })).toBeInTheDocument()
  })
})
