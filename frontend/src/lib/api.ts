import type { CalculationResult, OperationName, ApiErrorBody } from '../types'

// Base URL defaults to a relative path so the browser build works behind the
// nginx proxy with zero configuration. Local dev / custom deployments can
// override it via VITE_API_BASE_URL (e.g. http://localhost:8000/api/v1).
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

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
