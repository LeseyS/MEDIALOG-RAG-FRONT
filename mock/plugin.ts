import type { Plugin, Connect } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { answerText, helpPage, imageSvg, sections, tasks } from './data'

interface Account {
  email: string
  password: string
}

interface Query {
  query_id: number
  query: string
  created_at: string
  answer?: string
  degraded: boolean
  reason?: string
}

const allowedDomain = 'clinic.local'
const minPasswordLength = 10
const storeAnswers = process.env.MOCK_STORE_ANSWERS === 'true'
const accounts = new Map<string, Account>([['doctor@clinic.local', { email: 'doctor@clinic.local', password: 'password123' }]])
const sessions = new Map<string, string>()
const queries: Query[] = []
const feedback = new Map<number, { helpful: boolean | null; comment?: string }>()

let queryCounter = 0

const healthStatus = process.env.MOCK_HEALTH ?? 'ok'

function json(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  const payload = JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers })
  res.end(payload)
}

function fail(res: ServerResponse, status: number, error: string): void {
  json(res, status, { error })
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown> | null> {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
  } catch {
    return null
  }
}

function sessionEmail(req: IncomingMessage): string | null {
  const raw = req.headers.cookie ?? ''
  const token = raw
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('session='))
    ?.slice('session='.length)

  if (!token) return null
  return sessions.get(token) ?? null
}

function newSession(email: string): string {
  const token = Math.random().toString(36).slice(2)
  sessions.set(token, email)
  return token
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function shape(query: string): { degraded: boolean; reason?: string; empty: boolean } {
  const text = query.toLowerCase()
  if (text.includes('пусто')) return { degraded: true, reason: 'nothing found', empty: true }
  if (text.includes('выключено')) return { degraded: true, reason: 'llm disabled', empty: false }
  if (text.includes('недоступно')) return { degraded: true, reason: 'llm unavailable', empty: false }
  if (text.includes('ошибка')) return { degraded: false, empty: false }
  return { degraded: false, empty: false }
}

export function mockApi(): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    const url = (req.url ?? '').split('?')[0]
    if (!url.startsWith('/api/')) {
      next()
      return
    }

    void route(req, res).catch(() => fail(res, 500, 'mock failure'))
  }

  async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const url = (req.url ?? '').split('?')[0]
    const method = req.method ?? 'GET'

    if (url === '/api/v1/health') {
      const down = healthStatus === 'down'
      json(res, down ? 503 : 200, {
        status: healthStatus,
        postgres: { ok: !down, error: down ? 'connection refused' : undefined },
        embedder: { ok: healthStatus === 'ok', error: healthStatus === 'ok' ? undefined : 'sidecar unreachable' },
        model: 'deepvk/USER-bge-m3',
        device: 'mps',
        dimension: 1024,
      })
      return
    }

    const image = /^\/api\/v1\/images\/(\d+)$/.exec(url)
    if (image) {
      const id = Number(image[1])
      const known = sections.flatMap((section) => section.images).find((item) => item.id === id)
      if (!known) {
        fail(res, 404, 'image not found')
        return
      }
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' })
      res.end(imageSvg(id, known.caption))
      return
    }

    if (url === '/api/v1/auth/register' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const email = String(body.email ?? '').toLowerCase()
      const password = String(body.password ?? '')
      if (!email.endsWith(`@${allowedDomain}`)) {
        fail(res, 403, 'email domain not allowed')
        return
      }
      if (password.length < minPasswordLength) {
        fail(res, 400, 'password too short')
        return
      }
      if (accounts.has(email)) {
        fail(res, 409, 'email already registered')
        return
      }
      accounts.set(email, { email, password })
      json(res, 200, { email }, { 'Set-Cookie': `session=${newSession(email)}; HttpOnly; Path=/; SameSite=Lax` })
      return
    }

    if (url === '/api/v1/auth/login' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const email = String(body.email ?? '').toLowerCase()
      const account = accounts.get(email)
      if (!account || account.password !== String(body.password ?? '')) {
        await wait(300)
        fail(res, 401, 'invalid credentials')
        return
      }
      json(res, 200, { email }, { 'Set-Cookie': `session=${newSession(email)}; HttpOnly; Path=/; SameSite=Lax` })
      return
    }

    if (url === '/api/v1/auth/logout' && method === 'POST') {
      json(res, 200, {}, { 'Set-Cookie': 'session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax' })
      return
    }

    const email = sessionEmail(req)

    if (url === '/api/v1/auth/me') {
      if (!email) {
        fail(res, 401, 'unauthorized')
        return
      }
      json(res, 200, { email })
      return
    }

    if (!email) {
      fail(res, 401, 'unauthorized')
      return
    }

    const help = /^\/api\/v1\/help\/(.+)$/.exec(url)
    if (help && method === 'GET') {
      const key = decodeURIComponent(help[1])
      if (!sections.some((section) => section.web_link.endsWith(`/${key}`))) {
        fail(res, 404, 'page not found')
        return
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=86400' })
      res.end(helpPage(key))
      return
    }

    if (url === '/api/v1/search' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const query = String(body.query ?? '').trim()
      if (query === '') {
        fail(res, 400, 'empty query')
        return
      }
      if (query.toLowerCase().includes('ошибка')) {
        fail(res, 500, 'search failed')
        return
      }

      await wait(400)
      const kind = shape(query)
      queryCounter += 1
      const record: Query = {
        query_id: queryCounter,
        query,
        created_at: new Date().toISOString(),
        degraded: kind.degraded,
      }
      queries.unshift(record)
      json(res, 200, { sections: kind.empty ? [] : sections, query_id: record.query_id })
      return
    }

    if (url === '/api/v1/tasks/search' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const query = String(body.query ?? '').trim()
      if (query === '') {
        fail(res, 400, 'empty query')
        return
      }
      if (query.toLowerCase().includes('ошибка')) {
        fail(res, 500, 'search failed')
        return
      }

      await wait(400)
      const text = query.toLowerCase()
      const unavailable = text.includes('недоступно') || healthStatus === 'degraded'
      const empty = text.includes('пусто')
      queryCounter += 1
      json(res, 200, {
        degraded: unavailable,
        ...(unavailable ? { reason: 'embedder unavailable' } : {}),
        tasks: unavailable || empty ? [] : tasks,
        query_id: queryCounter,
      })
      return
    }

    if (url === '/api/v1/answer' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const query = String(body.query ?? '').trim()
      if (query === '') {
        fail(res, 400, 'empty query')
        return
      }
      if (query.toLowerCase().includes('ошибка')) {
        await wait(1500)
        fail(res, 500, 'search failed')
        return
      }

      await wait(2500)
      const kind = shape(query)
      const found = kind.empty ? [] : sections
      const answer = kind.degraded ? '' : answerText
      const record = queries.find((item) => item.query === query)
      if (record) {
        record.answer = storeAnswers ? answer : undefined
        record.degraded = kind.degraded
        record.reason = kind.reason
      }

      json(res, 200, {
        answer,
        model: kind.degraded ? undefined : 'deepseek/deepseek-v4-flash-0731',
        degraded: kind.degraded,
        reason: kind.reason,
        usage: kind.degraded ? undefined : { prompt_tokens: 4098, completion_tokens: 347 },
        sections: found,
        query_id: record?.query_id,
      })
      return
    }

    if (url === '/api/v1/feedback' && method === 'POST') {
      const body = await readBody(req)
      if (!body) {
        fail(res, 400, 'malformed json')
        return
      }
      const queryId = Number(body.query_id)
      if (!Number.isInteger(queryId) || queryId <= 0) {
        fail(res, 400, 'invalid query id')
        return
      }
      if (!queries.some((item) => item.query_id === queryId)) {
        fail(res, 404, 'query not found')
        return
      }
      const comment = body.comment === undefined ? undefined : String(body.comment)
      if (comment !== undefined && comment.length > 2000) {
        fail(res, 400, 'comment is too long')
        return
      }
      const helpful = body.helpful === null ? null : Boolean(body.helpful)
      feedback.set(queryId, { helpful, comment })
      console.log(`[mock] feedback query_id=${queryId} helpful=${helpful}`)
      res.writeHead(204)
      res.end()
      return
    }

    if (url === '/api/v1/history' && method === 'GET') {
      json(res, 200, { items: queries.slice(0, 50) })
      return
    }


    const historyItem = /^\/api\/v1\/history\/(\d+)$/.exec(url)
    if (historyItem && method === 'GET') {
      const item = queries.find((entry) => entry.query_id === Number(historyItem[1]))
      if (!item) {
        fail(res, 404, 'query not found')
        return
      }
      json(res, 200, item)
      return
    }

    fail(res, 404, 'not found')
  }

  return {
    name: 'medialog-mock-api',
    configureServer(server) {
      server.middlewares.use(handler)
      server.config.logger.info('[mock] API заглушка включена, вход doctor@clinic.local / password123')
      if (storeAnswers) server.config.logger.info('[mock] тексты ответов сохраняются в историю')
    },
  }
}
