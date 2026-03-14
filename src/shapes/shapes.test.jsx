import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { renderShape } from './index'

const TYPES = ['rect', 'cylinder', 'server', 'cloud', 'computer', 'phone', 'end-user', 'circle', 'note']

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

  it('renders note shape with transparent fill and dashed border', () => {
    const { container } = render(
      <svg>
        {renderShape({ type: 'note', x: 0, y: 0, width: 160, height: 100, color: '#1a2332', label: 'id: int\nname: text', id: '1' })}
      </svg>
    )
    const rect = container.querySelector('rect')
    expect(rect).toBeTruthy()
    expect(rect.getAttribute('fill')).toBe('transparent')
    expect(rect.getAttribute('strokeDasharray') ?? rect.getAttribute('stroke-dasharray')).toBeTruthy()
  })

  it('renders rect in handwritten mode with rough paths instead of a single rect element', () => {
    const { container } = render(
      <svg>
        {renderShape({ type: 'rect', x: 0, y: 0, width: 120, height: 60, color: '#1e3a5f', label: 'Test', id: '1' }, 'handwritten')}
      </svg>
    )
    const g = container.querySelector('g')
    expect(g).toBeTruthy()
    // In handwritten mode, shapes are rendered as <path> elements (from rough.js), not <rect>
    const paths = g.querySelectorAll('path')
    expect(paths.length).toBeGreaterThanOrEqual(1)
    // Should NOT have a plain <rect> element inside the shape group
    const rects = g.querySelectorAll('rect')
    expect(rects.length).toBe(0)
  })

  it.each(TYPES)('renders %s in handwritten mode without crashing', (type) => {
    const { container } = render(
      <svg>
        {renderShape({ type, x: 0, y: 0, width: 120, height: 60, color: '#1e3a5f', label: 'Test', id: '1' }, 'handwritten')}
      </svg>
    )
    expect(container.querySelector('svg')).toBeTruthy()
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
