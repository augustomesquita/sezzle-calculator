import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { calculate, ApiError } from './api'

function mockFetch(response: { ok: boolean; status?: number; body: unknown }) {
  return vi.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? (response.ok ? 200 : 400),
    json: async () => response.body,
  } as Response)
}

describe('calculate', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch({ ok: true, body: { result: 2.5 } }))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns the numeric result on success', async () => {
    const value = await calculate('divide', [10, 4])
    expect(value).toBe(2.5)
  })

  it('sends operation and operands as JSON', async () => {
    const spy = mockFetch({ ok: true, body: { result: 42 } })
    vi.stubGlobal('fetch', spy)
    await calculate('multiply', [7, 6])
    const [, init] = spy.mock.calls[0]
    expect(JSON.parse((init as RequestInit).body as string)).toEqual({
      operation: 'multiply',
      operands: [7, 6],
    })
  })

  it('throws ApiError with the backend code on a 400', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetch({
        ok: false,
        status: 400,
        body: { error: { code: 'DIVIDE_BY_ZERO', message: 'Cannot divide by zero' } },
      }),
    )
    await expect(calculate('divide', [1, 0])).rejects.toMatchObject({
      name: 'ApiError',
      code: 'DIVIDE_BY_ZERO',
      message: 'Cannot divide by zero',
    })
  })

  it('wraps network failures in an ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(calculate('add', [1, 2])).rejects.toBeInstanceOf(ApiError)
  })
})
