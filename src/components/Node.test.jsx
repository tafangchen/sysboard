import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Node from './Node'

const baseNode = { id: '1', type: 'rect', x: 100, y: 100, width: 140, height: 50, color: '#1e3a5f', label: 'Test' }

describe('Node', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <svg>
        <Node node={baseNode} isSelected={false} dispatch={() => {}} svgRef={{ current: null }} viewBox={{ x: 0, y: 0, width: 800, height: 600 }} />
      </svg>
    )
    expect(container.querySelector('g')).toBeTruthy()
  })

  it('shows resize handles when selected', () => {
    const { container } = render(
      <svg>
        <Node node={baseNode} isSelected={true} dispatch={() => {}} svgRef={{ current: null }} viewBox={{ x: 0, y: 0, width: 800, height: 600 }} />
      </svg>
    )
    // 8 resize handles (square rects)
    const rects = container.querySelectorAll('rect.resize-handle')
    expect(rects.length).toBe(8)
  })
})
