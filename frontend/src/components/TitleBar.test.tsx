import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TitleBar from './TitleBar'

afterEach(() => {
  delete (window as Window).desktop
})

describe('TitleBar', () => {
  it('renders window controls', () => {
    render(<TitleBar />)
    expect(screen.getByRole('button', { name: 'Minimize' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Maximize' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('invokes the desktop bridge when present (Electron)', async () => {
    const desktop = { minimize: vi.fn(), maximize: vi.fn(), close: vi.fn() }
    ;(window as Window).desktop = desktop
    render(<TitleBar />)

    await userEvent.click(screen.getByRole('button', { name: 'Minimize' }))
    await userEvent.click(screen.getByRole('button', { name: 'Maximize' }))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(desktop.minimize).toHaveBeenCalledOnce()
    expect(desktop.maximize).toHaveBeenCalledOnce()
    expect(desktop.close).toHaveBeenCalledOnce()
  })

  it('no-ops in the browser where the bridge is absent', async () => {
    render(<TitleBar />)
    // Clicking must not throw when window.desktop is undefined.
    await expect(
      userEvent.click(screen.getByRole('button', { name: 'Close' })),
    ).resolves.not.toThrow()
  })
})
