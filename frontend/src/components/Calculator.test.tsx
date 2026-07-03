import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Calculator from './Calculator'
import { ApiError } from '../lib/api'
import type { OperationName } from '../types'

// A fake backend mirroring the Go service, so the component test exercises the
// real hook + reducer wiring without a network.
const fakeBackend = async (operation: OperationName, operands: number[]): Promise<number> => {
  switch (operation) {
    case 'add':
      return operands[0] + operands[1]
    case 'subtract':
      return operands[0] - operands[1]
    case 'multiply':
      return operands[0] * operands[1]
    case 'divide':
      if (operands[1] === 0) throw new ApiError('DIVIDE_BY_ZERO', 'Cannot divide by zero')
      return operands[0] / operands[1]
    case 'power':
      return operands[0] ** operands[1]
    case 'sqrt':
      if (operands[0] < 0) throw new ApiError('NEGATIVE_SQRT', 'Cannot take the square root of a negative number')
      return Math.sqrt(operands[0])
    case 'percentage':
      return operands[0] / 100
  }
}

const main = () => screen.getByTestId('display').textContent
const history = () => screen.getByTestId('history').textContent
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

describe('Calculator', () => {
  it('shows the live expression, then the result with the completed expression above', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('2')
    await press('+')
    await press('2')
    expect(main()).toBe('2 + 2') // live expression in the main zone
    await press('=')
    await waitFor(() => expect(main()).toBe('4')) // result in the main zone
    expect(history()).toBe('2 + 2 =') // completed expression above
  })

  it('continues from the result on the next operation', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('2')
    await press('+')
    await press('2')
    await press('=')
    await waitFor(() => expect(main()).toBe('4'))
    await press('+')
    await press('2')
    await press('=')
    await waitFor(() => expect(main()).toBe('6'))
    expect(history()).toBe('4 + 2 =')
  })

  it('repeats the last operation on subsequent = presses (Google-style)', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('2')
    await press('+')
    await press('3')
    await press('=')
    await waitFor(() => expect(main()).toBe('5'))
    await press('=')
    await waitFor(() => expect(main()).toBe('8')) // 5 + 3
    await press('=')
    await waitFor(() => expect(main()).toBe('11')) // 8 + 3
    expect(history()).toBe('8 + 3 =')
  })

  it('computes a basic multiplication', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('7')
    await press('×')
    await press('6')
    await press('=')
    await waitFor(() => expect(main()).toBe('42'))
  })

  it('resolves a pending operation when a new operator is pressed', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('2')
    await press('+')
    await press('3')
    await press('×') // resolves 2 + 3 = 5, then applies ×
    await waitFor(() => expect(main()).toBe('5 ×'))
  })

  it('renders exponentiation as a superscript with a box placeholder', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('2')
    await press('xʸ')
    expect(main()).toBe('2▫') // empty exponent placeholder
    await press('2')
    expect(main()).toBe('2²') // exponent as superscript
    await press('=')
    await waitFor(() => expect(main()).toBe('4'))
    expect(history()).toBe('2² =')
  })

  it('shows a readable error on divide by zero and stays usable', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('8')
    await press('÷')
    await press('0')
    await press('=')
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Cannot divide by zero'))
    await press('5')
    expect(main()).toBe('5')
  })

  it('applies a contextual percentage of the left operand (100 - 10% = 90)', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('1')
    await press('0')
    await press('0')
    await press('−')
    await press('1')
    await press('0')
    await press('%')
    await waitFor(() => expect(main()).toBe('100 − 10%'))
    await press('=')
    await waitFor(() => expect(main()).toBe('90'))
    expect(history()).toBe('100 − 10% =')
  })

  it('applies a standalone percentage (50% = 0.5)', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('5')
    await press('0')
    await press('%')
    await waitFor(() => expect(main()).toBe('0.5'))
    expect(history()).toBe('50% =')
  })

  it('applies a unary square root immediately with a history line', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('9')
    await press('√')
    await waitFor(() => expect(main()).toBe('3'))
    expect(history()).toBe('√(9) =')
  })

  it('clears back to zero', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await press('5')
    await press('C')
    expect(main()).toBe('0')
  })

  it('supports keyboard input including operators and Enter', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await userEvent.keyboard('5*3')
    expect(main()).toBe('5 × 3')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(main()).toBe('15'))
  })

  it('supports Backspace and Escape from the keyboard', async () => {
    render(<Calculator calculate={fakeBackend} />)
    await userEvent.keyboard('12')
    expect(main()).toBe('12')
    await userEvent.keyboard('{Backspace}')
    expect(main()).toBe('1')
    await userEvent.keyboard('{Escape}')
    expect(main()).toBe('0')
  })
})
