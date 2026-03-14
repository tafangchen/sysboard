import { RoughGenerator } from 'roughjs/bin/generator'

const gen = new RoughGenerator()

const ROUGH_OPTIONS = {
  roughness: 1.4,
  strokeWidth: 1.5,
  bowing: 1,
}

/** Maps fill color to its border highlight color. */
const BORDERS = {
  '#ffffff': '#aaaaaa',
  '#1e3a5f': '#ffffff',
  '#2d4a1e': '#ffffff',
  '#4a1e1e': '#ffffff',
  '#3a2d1e': '#ffffff',
  '#2d1e4a': '#ffffff',
  '#2a2a2a': '#ffffff',
  '#1a2332': '#ffffff',
}

export function lightenColor(hex) {
  return BORDERS[hex] ?? '#888888'
}

function opsToPath(ops) {
  return ops.map(op => {
    if (op.op === 'move') return `M${op.data[0]},${op.data[1]}`
    if (op.op === 'lineTo') return `L${op.data[0]},${op.data[1]}`
    if (op.op === 'bcurveTo') return `C${op.data[0]},${op.data[1]} ${op.data[2]},${op.data[3]} ${op.data[4]},${op.data[5]}`
    return ''
  }).join(' ')
}

// Returns array of { key, d, fill, stroke } objects for React rendering
// rough.js set types:
//   'fillPath'   — solid fill polygon (fillStyle: 'solid')
//   'fillSketch' — hachure/cross-hatch lines
//   'path'       — outer stroke outline
function roughPaths(shape, color, key) {
  return shape.sets.flatMap((set, si) =>
    set.ops.length === 0 ? [] : [{
      key: `${key}-${si}`,
      d: opsToPath(set.ops),
      fill: set.type === 'fillPath' ? color : 'none',
      stroke: set.type === 'path' ? lightenColor(color) : set.type === 'fillSketch' ? color : 'none',
    }]
  )
}

export function roughRect(x, y, width, height, color, key) {
  const shape = gen.rectangle(x, y, width, height, {
    ...ROUGH_OPTIONS,
    fill: color,
    fillStyle: 'solid',
    stroke: lightenColor(color),
  })
  return roughPaths(shape, color, key)
}

export function roughEllipse(cx, cy, width, height, color, key) {
  const shape = gen.ellipse(cx, cy, width, height, {
    ...ROUGH_OPTIONS,
    fill: color,
    fillStyle: 'solid',
    stroke: lightenColor(color),
  })
  return roughPaths(shape, color, key)
}

export function roughLine(x1, y1, x2, y2, color, key) {
  const shape = gen.line(x1, y1, x2, y2, { ...ROUGH_OPTIONS, stroke: color })
  return roughPaths(shape, color, key)
}

export function roughPath(d, color, key) {
  const shape = gen.path(d, {
    ...ROUGH_OPTIONS,
    fill: color,
    fillStyle: 'solid',
    stroke: lightenColor(color),
  })
  return roughPaths(shape, color, key)
}

export function roughRectNoFill(x, y, width, height, color, key) {
  const shape = gen.rectangle(x, y, width, height, {
    ...ROUGH_OPTIONS,
    fill: 'none',
    stroke: lightenColor(color),
  })
  return roughPaths(shape, color, key)
}

export function roughCircle(cx, cy, diameter, color, key) {
  const shape = gen.circle(cx, cy, diameter, {
    ...ROUGH_OPTIONS,
    fill: color,
    fillStyle: 'solid',
    stroke: lightenColor(color),
  })
  return roughPaths(shape, color, key)
}
