import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderShape } from './index'

const TYPES = ['rect', 'cylinder', 'server', 'cloud', 'computer', 'phone', 'end-user', 'circle']

describe('renderShape', () => {
  it.each(TYPES)('renders %s without crashing', (type) => {
    const { container } = render(
      <svg>
        {renderShape({ type, x: 0, y: 0, width: 120, height: 60, color: '#1e3a5f', label: 'Test', id: '1' })}
      </svg>
    )
    expect(container.querySelector('svg')).toBeTruthy()
  })

  it.each(TYPES)('renders %s multi-line label as multiple tspan elements', (type) => {
    const { container } = render(
      <svg>
        {renderShape({ type, x: 0, y: 0, width: 120, height: 60, color: '#1e3a5f', label: 'Line1\nLine2\nLine3', id: '1' })}
      </svg>
    )
    const tspans = container.querySelectorAll('tspan')
    expect(tspans.length).toBe(3)
    expect(tspans[0].textContent).toBe('Line1')
    expect(tspans[1].textContent).toBe('Line2')
    expect(tspans[2].textContent).toBe('Line3')
  })

  it('renders empty lines with a space to preserve height', () => {
    const { container } = render(
      <svg>
        {renderShape({ type: 'rect', x: 0, y: 0, width: 120, height: 60, color: '#1e3a5f', label: 'A\n\nB', id: '1' })}
      </svg>
    )
    const tspans = container.querySelectorAll('tspan')
    expect(tspans.length).toBe(3)
    expect(tspans[0].textContent).toBe('A')
    expect(tspans[1].textContent).toBe(' ')
    expect(tspans[2].textContent).toBe('B')
  })
})
