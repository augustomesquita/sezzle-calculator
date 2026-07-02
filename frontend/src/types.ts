// Shared types mirroring the backend contract (see specs .../contracts/openapi.yaml).

export type OperationName =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'
  | 'sqrt'
  | 'percentage'

export interface CalculationRequest {
  operation: OperationName
  operands: number[]
}

export interface CalculationResult {
  operation: OperationName
  operands: number[]
  result: number
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
  }
}
