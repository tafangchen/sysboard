import { render } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Edge from './Edge'

const fromNode = { id: 'a', x: 0,   y: 100, width: 80, height: 40, color: '#1e3a5f', label: '', type: 'rect' }
const toNode   = { id: 'b', x: 300, y: 100, width: 80, height: 40, color: '#1e3a5f', label: '', type: 'rect' }
const edge = { id: 'e1', fromNodeId: 'a', fromAnchor: 'right', toNodeId: 'b', toAnchor: 'left', label: 'HTTP' }

describe('Edge', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <svg>
        <defs>
          <marker id="arrowhead" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#666" />
          </marker>
          <marker id="arrowhead-selected" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#4a9eff" />
          </marker>
        </defs>
        <Edge edge={edge} fromNode={fromNode} toNode={toNode} isSelected={false} dispatch={() => {}} svgRef={{ current: null }} viewBox={{ x: 0, y: 0, width: 800, height: 600 }} />
      </svg>
    )
    expect(container.querySelector('path')).toBeTruthy()
  })

  it('renders the label', () => {
    const { getByText } = render(
      <svg>
        <defs>
          <marker id="arrowhead" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#666" />
          </marker>
          <marker id="arrowhead-selected" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="#4a9eff" />
          </marker>
        </defs>
        <Edge edge={edge} fromNode={fromNode} toNode={toNode} isSelected={false} dispatch={() => {}} svgRef={{ current: null }} viewBox={{ x: 0, y: 0, width: 800, height: 600 }} />
      </svg>
    )
    expect(getByText('HTTP')).toBeTruthy()
  })
})
