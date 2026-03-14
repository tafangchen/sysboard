/**
 * Returns the 4 cardinal anchor points (midpoints of each edge) of a node.
 * All coordinates are in SVG logical space.
 */
export function getAnchorPoints(node) {
  const { x, y, width, height } = node
  return {
    top:    { x: x + width / 2, y },
    right:  { x: x + width,     y: y + height / 2 },
    bottom: { x: x + width / 2, y: y + height },
    left:   { x,                y: y + height / 2 },
  }
}

/**
 * Converts browser client (screen) coordinates to SVG logical coordinates,
 * accounting for the current pan offset stored in viewBox.
 */
export function clientToSvg(clientX, clientY, svgRect, viewBox) {
  const scaleX = viewBox.width  / svgRect.width
  const scaleY = viewBox.height / svgRect.height
  return {
    x: (clientX - svgRect.left) * scaleX + viewBox.x,
    y: (clientY - svgRect.top)  * scaleY + viewBox.y,
  }
}

/**
 * Returns the name of the anchor on `node` closest to `point`.
 */
export function nearestAnchor(node, point) {
  const anchors = getAnchorPoints(node)
  let best = null
  let bestDist = Infinity
  for (const [name, anchor] of Object.entries(anchors)) {
    const d = Math.hypot(point.x - anchor.x, point.y - anchor.y)
    if (d < bestDist) { bestDist = d; best = name }
  }
  return best
}

/**
 * Direction offsets for each anchor: the control point exits/enters
 * in the anchor's natural direction.
 */
const ANCHOR_OFFSETS = {
  top:    (dist) => ({ dx: 0,     dy: -dist }),
  right:  (dist) => ({ dx: dist,  dy: 0     }),
  bottom: (dist) => ({ dx: 0,     dy: dist  }),
  left:   (dist) => ({ dx: -dist, dy: 0     }),
}

/**
 * Returns an SVG cubic bezier path `d` attribute from one anchor to another.
 * Control points are offset in the anchor's natural direction for natural-looking curves.
 */
export function getEdgePath(from, fromAnchor, to, toAnchor) {
  const dist = Math.max(40, Math.hypot(to.x - from.x, to.y - from.y) * 0.4)
  const c1 = ANCHOR_OFFSETS[fromAnchor](dist)
  const c2 = ANCHOR_OFFSETS[toAnchor](dist)
  return `M${from.x},${from.y} C${from.x + c1.dx},${from.y + c1.dy} ${to.x + c2.dx},${to.y + c2.dy} ${to.x},${to.y}`
}
