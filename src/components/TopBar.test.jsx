import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TopBar from './TopBar'

describe('TopBar', () => {
  it('renders app title', () => {
    render(<TopBar fontSize={14} onFontSizeChange={() => {}} onToggleNotes={() => {}} />)
    expect(screen.getByText(/System Design/i)).toBeTruthy()
  })

  it('calls onFontSizeChange with decreased value when A- clicked', () => {
    const handler = vi.fn()
    render(<TopBar fontSize={14} onFontSizeChange={handler} onToggleNotes={() => {}} />)
    screen.getByText('A−').click()
    expect(handler).toHaveBeenCalledWith(13)
  })

  it('calls onFontSizeChange with increased value when A+ clicked', () => {
    const handler = vi.fn()
    render(<TopBar fontSize={14} onFontSizeChange={handler} onToggleNotes={() => {}} />)
    screen.getByText('A+').click()
    expect(handler).toHaveBeenCalledWith(15)
  })
})
