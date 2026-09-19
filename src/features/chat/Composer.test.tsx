import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Composer } from './Composer'

function setup(value: string, busy = false) {
  const onSubmit = vi.fn()
  const onChange = vi.fn()
  render(<Composer value={value} onChange={onChange} onSubmit={onSubmit} busy={busy} />)
  return { onSubmit, onChange }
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
})
