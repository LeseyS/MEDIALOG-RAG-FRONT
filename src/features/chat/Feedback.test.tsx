import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Feedback } from './Feedback'

const calls: Array<{ url: string; body: Record<string, unknown> }> = []

function mockFetch(responder: () => Response | Promise<Response>) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(input), body: JSON.parse(String(init?.body ?? '{}')) })
    return responder()
  })
}

const ok = () => new Response(null, { status: 204 })
const broken = () => new Response(JSON.stringify({ error: 'feedback failed' }), { status: 500 })

beforeEach(() => {
  calls.length = 0
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Feedback', () => {
  it('sends a positive vote', async () => {
    vi.stubGlobal('fetch', mockFetch(ok))
    const user = userEvent.setup()
    render(<Feedback queryId={42} />)

    await user.click(screen.getByRole('button', { name: 'Помогло' }))

    expect(screen.getByRole('button', { name: 'Помогло' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(calls).toHaveLength(1))
    expect(calls[0].url).toBe('/api/v1/feedback')
    expect(calls[0].body).toEqual({ query_id: 42, helpful: true })
  })

  it('opens a comment field on a negative vote', async () => {
    vi.stubGlobal('fetch', mockFetch(ok))
    const user = userEvent.setup()
    render(<Feedback queryId={7} />)

    expect(screen.queryByLabelText('Что не так')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Не помогло' }))
    expect(screen.getByLabelText('Что не так')).toBeInTheDocument()
  })

  it('sends the comment together with the vote', async () => {
    vi.stubGlobal('fetch', mockFetch(ok))
    const user = userEvent.setup()
    render(<Feedback queryId={7} />)

    await user.click(screen.getByRole('button', { name: 'Не помогло' }))
    await user.type(screen.getByLabelText('Что не так'), 'нашлись не те разделы')
    await user.click(screen.getByRole('button', { name: 'Отправить' }))

    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1].body).toEqual({ query_id: 7, helpful: false, comment: 'нашлись не те разделы' })
  })

  it('clears the vote when the same button is pressed twice', async () => {
    vi.stubGlobal('fetch', mockFetch(ok))
    const user = userEvent.setup()
    render(<Feedback queryId={3} />)

    await user.click(screen.getByRole('button', { name: 'Помогло' }))
    await user.click(screen.getByRole('button', { name: 'Помогло' }))

    expect(screen.getByRole('button', { name: 'Помогло' })).toHaveAttribute('aria-pressed', 'false')
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1].body).toEqual({ query_id: 3, helpful: null })
  })

  it('changes the vote without clearing it', async () => {
    vi.stubGlobal('fetch', mockFetch(ok))
    const user = userEvent.setup()
    render(<Feedback queryId={3} />)

    await user.click(screen.getByRole('button', { name: 'Помогло' }))
    await user.click(screen.getByRole('button', { name: 'Не помогло' }))

    expect(screen.getByRole('button', { name: 'Не помогло' })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1].body).toEqual({ query_id: 3, helpful: false })
  })

  it('retries once and stays silent when the request keeps failing', async () => {
    vi.stubGlobal('fetch', mockFetch(broken))
    const user = userEvent.setup()
    render(<Feedback queryId={9} />)

    await user.click(screen.getByRole('button', { name: 'Помогло' }))

    await waitFor(() => expect(calls).toHaveLength(2))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Помогло' })).toHaveAttribute('aria-pressed', 'true')
  })
})
