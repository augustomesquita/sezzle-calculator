import type { CalculationResult, OperationName, ApiErrorBody } from '../types'

// Resolve the API base URL once:
//  - explicit VITE_API_BASE_URL wins (local dev / custom deployments);
//  - Electron's production build loads via file://, where a relative /api path
//    cannot be proxied, so fall back to the backend's default local address;
//  - otherwise use a relative path so the browser build works behind the nginx
//    proxy with zero configuration.
function resolveBaseUrl(): string {
  if (import.meta.env.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'http://localhost:8000/api/v1'
  }
  return '/api/v1'
}

const API_BASE_URL = resolveBaseUrl()

// ApiError carries the backend's stable error code alongside a human message,
// so the UI can show the message and, if needed, branch on the code.
export class ApiError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/**
 * calculate sends one operation to the backend and returns the numeric result.
 * All failures surface as an ApiError with a readable message — network faults
 * included — so callers have a single error type to handle.
 */
export async function calculate(
  operation: OperationName,
  operands: number[],
): Promise<number> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation, operands }),
    })
  } catch {
    throw new ApiError('NETWORK_ERROR', 'Cannot reach the calculator service')
  }

  const data = await parseJson(response)

  if (!response.ok) {
    const body = data as ApiErrorBody | null
    throw new ApiError(
      body?.error?.code ?? 'HTTP_ERROR',
      body?.error?.message ?? `Request failed (${response.status})`,
    )
  }

  return (data as CalculationResult).result
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}
