import { describe, it, expect } from 'vitest'
import { getAnchorPoints, clientToSvg, nearestAnchor, getEdgePath } from './geometry'

describe('getAnchorPoints', () => {
  it('returns 4 anchor points for a node', () => {
    const node = { x: 100, y: 100, width: 80, height: 40 }
    const anchors = getAnchorPoints(node)
    expect(anchors.top).toEqual({ x: 140, y: 100 })
    expect(anchors.right).toEqual({ x: 180, y: 120 })
    expect(anchors.bottom).toEqual({ x: 140, y: 140 })
    expect(anchors.left).toEqual({ x: 100, y: 120 })
  })
})

describe('clientToSvg', () => {
  it('converts client coords to SVG logical coords accounting for pan offset', () => {
    const svgRect = { left: 0, top: 0, width: 800, height: 600 }
    const viewBox = { x: 100, y: 50, width: 800, height: 600 }
    expect(clientToSvg(200, 150, svgRect, viewBox)).toEqual({ x: 300, y: 200 })
  })
})

describe('nearestAnchor', () => {
  it('returns the anchor name closest to a given point', () => {
    const node = { x: 100, y: 100, width: 80, height: 40 }
    expect(nearestAnchor(node, { x: 190, y: 120 })).toBe('right')
    expect(nearestAnchor(node, { x: 140, y: 95 })).toBe('top')
  })
})

describe('getEdgePath', () => {
  it('returns an SVG path string respecting anchor directions', () => {
    const path = getEdgePath(
      { x: 180, y: 100 }, 'right',
      { x: 300, y: 100 }, 'left'
    )
    expect(typeof path).toBe('string')
    expect(path.startsWith('M')).toBe(true)
    expect(path).toContain('C')
  })

  it('control points exit in the correct direction for each anchor', () => {
    // right anchor: control point should be to the right of from
    const rightPath = getEdgePath({ x: 0, y: 0 }, 'right', { x: 200, y: 0 }, 'left')
    // Parse the path to verify control point direction
    const rightMatch = rightPath.match(/M0,0 C([\d.]+),([\d.]+)/)
    expect(rightMatch).not.toBeNull()
    expect(Number(rightMatch[1])).toBeGreaterThan(0) // cp1.x > from.x (exits right)
    expect(Number(rightMatch[2])).toBe(0)            // cp1.y == from.y (horizontal)

    // top anchor: control point should be above from (negative y direction)
    const topPath = getEdgePath({ x: 100, y: 100 }, 'top', { x: 100, y: 0 }, 'bottom')
    const topMatch = topPath.match(/M100,100 C([\d.]+),([\d.]+)/)
    expect(topMatch).not.toBeNull()
    expect(Number(topMatch[1])).toBe(100)              // cp1.x == from.x (vertical)
    expect(Number(topMatch[2])).toBeLessThan(100)      // cp1.y < from.y (exits upward)
  })
})
