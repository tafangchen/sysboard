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
})
