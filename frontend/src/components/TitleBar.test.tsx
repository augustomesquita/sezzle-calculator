import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TitleBar from './TitleBar'

describe('TitleBar', () => {
  it('renders the app title', () => {
    render(<TitleBar />)
    expect(screen.getByText('Calculator')).toBeInTheDocument()
  })
})
