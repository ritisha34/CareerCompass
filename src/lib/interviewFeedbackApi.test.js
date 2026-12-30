import { afterEach, describe, expect, it, vi } from 'vitest'
import handler from '../../api/interview-feedback.js'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: null,
    setHeader(name, value) { this.headers[name] = value },
    status(code) { this.statusCode = code; return this },
    json(body) { this.body = body; return this },
  }
}

function validRequest(ip = '192.0.2.50') {
  return {
    method: 'POST',
    headers: { 'x-forwarded-for': ip, 'content-length': '100' },
    body: {
      role: 'Data Analyst',
      questionId: 'data-analyst-sql',
      answer: 'Group sales by customer, sum amounts, order descending, and take ten.',
    },
  }
}

describe('Vercel interview feedback endpoint', () => {
  it('rejects unsupported methods', async () => {
    const response = createResponse()

    await handler({ method: 'GET', headers: {} }, response)

    expect(response.statusCode).toBe(405)
    expect(response.headers.Allow).toBe('POST')
  })

  it('does not call OpenAI when the server key is missing', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    const response = createResponse()

    await handler(validRequest('192.0.2.51'), response)

    expect(response.statusCode).toBe(503)
    expect(response.body.error).toMatch(/OPENAI_API_KEY/)
  })

  it('limits feedback requests per client within the request window', async () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    const responses = []

    for (let attempt = 0; attempt < 7; attempt += 1) {
      const response = createResponse()
      await handler(validRequest('192.0.2.53'), response)
      responses.push(response.statusCode)
    }

    expect(responses.slice(0, 6)).toEqual(Array(6).fill(503))
    expect(responses[6]).toBe(429)
  })

  it('returns validated rubric feedback without echoing the API key', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'server-test-key')
    vi.stubGlobal('fetch', vi.fn(async (_url, options) => ({
      ok: true,
      json: async () => ({
        choices: [{
          message: {
            content: JSON.stringify({
              criteria: { accuracy: 4, reasoning: 3, practicalApplication: 3, communication: 2 },
              feedback: 'Good use of grouping and aggregation.',
              strengths: 'Correctly sums sales by customer.',
              improvements: 'Mention how ties are handled.',
            }),
          },
        }],
      }),
      requestOptions: options,
    })))
    const response = createResponse()

    await handler(validRequest('192.0.2.52'), response)

    expect(response.statusCode).toBe(200)
    expect(response.body.score).toBe(75)
    expect(response.body.passed).toBe(true)
    expect(JSON.stringify(response.body)).not.toContain('server-test-key')
  })
})
