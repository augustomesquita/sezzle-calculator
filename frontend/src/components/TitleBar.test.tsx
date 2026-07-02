import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TitleBar from './TitleBar'

describe('TitleBar', () => {
  it('renders the app title', () => {
    render(<TitleBar theme="dark" onToggleTheme={() => {}} />)
    expect(screen.getByText('Calculator')).toBeInTheDocument()
  })

  it('offers switching to light mode when dark', () => {
    render(<TitleBar theme="dark" onToggleTheme={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()
  })

  it('offers switching to dark mode when light', () => {
    render(<TitleBar theme="light" onToggleTheme={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument()
  })

  it('invokes the toggle callback on click', async () => {
    const onToggle = vi.fn()
    render(<TitleBar theme="dark" onToggleTheme={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(onToggle).toHaveBeenCalledOnce()
  })
})
