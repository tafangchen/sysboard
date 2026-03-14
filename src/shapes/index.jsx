import { roughRect, roughCircle } from '../utils/roughShapes'

function renderRoughPaths(paths) {
  return paths.map(p => <path key={p.key} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={1.5} />)
}

export function renderShape(node, drawingStyle = 'clean') {
  const { type, x, y, width, height, color, label, id } = node
  const isHandwritten = drawingStyle === 'handwritten'

  switch (type) {
    case 'rect': {
      const lines = (label || '').split('\n')
      const centerX = x + width / 2
      const centerY = y + height / 2
      if (isHandwritten) {
        const paths = roughRect(x, y, width, height, color, id)
        return (
          <g key={id}>
            {renderRoughPaths(paths)}
            <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="middle"
              fill={textColor(color)} fontSize="var(--app-font-size)" fontFamily="var(--app-font-family)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}>
              {lines.map((line, i) => (
                <tspan key={i} x={centerX} dy={i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em'}>
                  {line || ' '}
                </tspan>
              ))}
            </text>
          </g>
        )
      }
      return (
        <g key={id}>
          <rect x={x} y={y} width={width} height={height} rx={4} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="middle"
            fill={textColor(color)} fontSize="var(--app-font-size)" fontFamily="var(--app-font-family)"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {lines.map((line, i) => (
              <tspan key={i} x={centerX} dy={i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em'}>
                {line || ' '}
              </tspan>
            ))}
          </text>
        </g>
      )
    }

    case 'circle': {
      const cx = x + width / 2
      const cy = y + height / 2
      const r = Math.min(width, height) / 2
      const lines = (label || '').split('\n')
      if (isHandwritten) {
        const paths = roughCircle(cx, cy, r * 2, color, id)
        return (
          <g key={id}>
            {renderRoughPaths(paths)}
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
              fill={textColor(color)} fontSize="var(--app-font-size)" fontFamily="var(--app-font-family)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}>
              {lines.map((line, i) => (
                <tspan key={i} x={cx} dy={i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em'}>
                  {line || ' '}
                </tspan>
              ))}
            </text>
          </g>
        )
      }
      return (
        <g key={id}>
          <circle cx={cx} cy={cy} r={r} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
            fill={textColor(color)} fontSize="var(--app-font-size)" fontFamily="var(--app-font-family)"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {lines.map((line, i) => (
              <tspan key={i} x={cx} dy={i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em'}>
                {line || ' '}
              </tspan>
            ))}
          </text>
        </g>
      )
    }

    case 'note': {
      const lines = label ? label.split('\n') : []
      const padTop = 12
      return (
        <g key={id}>
          <rect x={x} y={y} width={width} height={height} fill="transparent" stroke="none" />
          {lines.length > 0 && (
            <text
              x={x + 10} y={y + padTop + 4}
              textAnchor="start"
              fill="#8899aa"
              fontSize="var(--app-font-size)"
              fontFamily="var(--app-font-family)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {lines.map((line, i) => (
                <tspan key={i} x={x + 10} dy={i === 0 ? 0 : '1.3em'}>{line}</tspan>
              ))}
            </text>
          )}
        </g>
      )
    }

    default:
      return null
  }
}

/** Maps fill color to its border highlight color. */
function lighten(hex) {
  const BORDERS = {
    '#ffffff': '#aaaaaa',
    '#1e3a5f': '#4a9eff',
    '#2d4a1e': '#5cb85c',
    '#4a1e1e': '#e05c5c',
    '#3a2d1e': '#e0a050',
    '#2d1e4a': '#9b59b6',
    '#2a2a2a': '#888888',
    '#1a2332': '#4a6080',
  }
  return BORDERS[hex] ?? '#888888'
}

/** Returns readable text color for a given background fill. */
function textColor(hex) {
  return new Set(['#ffffff']).has(hex) ? '#1a1a1a' : '#c9d1d9'
}
