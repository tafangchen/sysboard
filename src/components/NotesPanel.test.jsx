import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import NotesPanel from './NotesPanel'

describe('NotesPanel', () => {
  it('renders when visible and not collapsed', () => {
    render(
      <NotesPanel visible notesCollapsed={false} text="" position={{ x: 100, y: 100 }}
        size={{ width: 200, height: 150 }} dispatch={() => {}} />
    )
    expect(screen.getByRole('textbox')).toBeTruthy()
  })

  it('does not render textarea when collapsed', () => {
    render(
      <NotesPanel visible notesCollapsed text="" position={{ x: 100, y: 100 }}
        size={{ width: 200, height: 150 }} dispatch={() => {}} />
    )
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('is hidden (display:none) when not visible', () => {
    const { container } = render(
      <NotesPanel visible={false} notesCollapsed={false} text="" position={{ x: 100, y: 100 }}
        size={{ width: 200, height: 150 }} dispatch={() => {}} />
    )
    expect(container.firstChild.style.display).toBe('none')
  })
})
