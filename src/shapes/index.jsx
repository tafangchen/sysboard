/**
 * Returns the SVG content for a given node.
 * All shapes render within the node's bounding box (x, y, width, height).
 * Color is applied as the fill tint.
 *
 * Label rendering:
 * - rect: label centered inside the box via SVG <text> with dominantBaseline="middle"
 * - cylinder: label centered inside the body via SVG <text> with dominantBaseline="middle"
 * - Icon shapes (server, cloud, computer, phone, end-user): label below the icon
 *
 * No text wrapping. Long labels are truncated visually by the node boundary.
 * No <foreignObject> — pure SVG <text> only.
 */
export function renderShape(node) {
  const { type, x, y, width, height, color, label, id } = node
  const labelY = y + height + 14  // label below icon shapes

  switch (type) {
    case 'rect': {
      const lines = (label || '').split('\n')
      const centerX = x + width / 2
      const centerY = y + height / 2
      return (
        <g key={id}>
          <rect x={x} y={y} width={width} height={height} rx={4} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <text x={centerX} y={centerY} textAnchor="middle" dominantBaseline="middle"
            fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {lines.map((line, i) => (
              <tspan
                key={i}
                x={centerX}
                dy={i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em'}
              >
                {line || ' '}
              </tspan>
            ))}
          </text>
        </g>
      )
    }

    case 'cylinder': {
      const rx = width / 2, ry = Math.min(12, height * 0.2)
      const cylLines = (label || '').split('\n')
      const cylCenterX = x + width / 2
      const cylCenterY = y + height / 2
      return (
        <g key={id}>
          <rect x={x} y={y + ry} width={width} height={height - ry * 2} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <ellipse cx={x + rx} cy={y + ry} rx={rx} ry={ry} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <ellipse cx={x + rx} cy={y + height - ry} rx={rx} ry={ry} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <text x={cylCenterX} y={cylCenterY} textAnchor="middle" dominantBaseline="middle"
            fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {cylLines.map((line, i) => (
              <tspan
                key={i}
                x={cylCenterX}
                dy={i === 0 ? `${-(cylLines.length - 1) * 0.65}em` : '1.3em'}
              >
                {line || ' '}
              </tspan>
            ))}
          </text>
        </g>
      )
    }

    case 'server': {
      const slabH = Math.floor(height / 3)
      return (
        <g key={id}>
          {[0, 1, 2].map(i => (
            <rect key={i} x={x} y={y + i * slabH} width={width} height={slabH - 2} rx={1} fill={color} stroke={lighten(color)} strokeWidth={1} />
          ))}
          {[0, 1, 2].map(i => (
            <circle key={i} cx={x + width - 10} cy={y + i * slabH + slabH / 2} r={3} fill="#5cb85c" />
          ))}
          {(() => { const lines = (label || '').split('\n'); const lx = x + width / 2; return (
            <text x={lx} y={labelY} textAnchor="middle" fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace">
              {lines.map((line, i) => (
                <tspan key={i} x={lx} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
              ))}
            </text>
          ); })()}
        </g>
      )
    }

    case 'cloud': {
      const cx = x + width / 2, cy = y + height / 2
      const w = width / 2, h = height / 2
      const d = `M${cx - w * 0.6},${cy + h * 0.4}
        Q${cx - w},${cy + h * 0.4} ${cx - w},${cy}
        Q${cx - w},${cy - h * 0.5} ${cx - w * 0.3},${cy - h * 0.6}
        Q${cx - w * 0.1},${cy - h} ${cx + w * 0.2},${cy - h * 0.7}
        Q${cx + w * 0.4},${cy - h} ${cx + w * 0.7},${cy - h * 0.5}
        Q${cx + w},${cy - h * 0.4} ${cx + w},${cy}
        Q${cx + w},${cy + h * 0.4} ${cx + w * 0.6},${cy + h * 0.4} Z`
      return (
        <g key={id}>
          <path d={d} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          {(() => { const lines = (label || '').split('\n'); return (
            <text x={cx} y={cy + 5} textAnchor="middle" fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace">
              {lines.map((line, i) => (
                <tspan key={i} x={cx} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
              ))}
            </text>
          ); })()}
        </g>
      )
    }

    case 'computer': {
      const monW = width, monH = height * 0.65
      const standW = width * 0.25, standH = height * 0.15
      const baseW = width * 0.5
      return (
        <g key={id}>
          {/* Monitor bezel */}
          <rect x={x} y={y} width={monW} height={monH} rx={2} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          {/* Screen */}
          <rect x={x + 4} y={y + 4} width={monW - 8} height={monH - 12} rx={1} fill="#0d1117" />
          {/* Stand */}
          <rect x={x + (width - standW) / 2} y={y + monH} width={standW} height={standH} fill={lighten(color)} />
          {/* Base */}
          <rect x={x + (width - baseW) / 2} y={y + monH + standH} width={baseW} height={4} rx={2} fill={lighten(color)} />
          {(() => { const lines = (label || '').split('\n'); const lx = x + width / 2; return (
            <text x={lx} y={labelY} textAnchor="middle" fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace">
              {lines.map((line, i) => (
                <tspan key={i} x={lx} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
              ))}
            </text>
          ); })()}
        </g>
      )
    }

    case 'phone': {
      const r = 5
      return (
        <g key={id}>
          <rect x={x} y={y} width={width} height={height} rx={r} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          {/* Screen */}
          <rect x={x + 4} y={y + 8} width={width - 8} height={height - 22} rx={2} fill="#0d1117" />
          {/* Home button */}
          <circle cx={x + width / 2} cy={y + height - 7} r={4} fill={lighten(color)} />
          {(() => { const lines = (label || '').split('\n'); const lx = x + width / 2; return (
            <text x={lx} y={labelY} textAnchor="middle" fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace">
              {lines.map((line, i) => (
                <tspan key={i} x={lx} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
              ))}
            </text>
          ); })()}
        </g>
      )
    }

    case 'end-user': {
      const cx = x + width / 2
      const headR = width * 0.22
      const headCy = y + headR + 4
      const bodyTop = headCy + headR
      return (
        <g key={id}>
          <circle cx={cx} cy={headCy} r={headR} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <path
            d={`M${x + 4},${y + height - 4} Q${x + 4},${bodyTop + 10} ${cx},${bodyTop + 10} Q${x + width - 4},${bodyTop + 10} ${x + width - 4},${y + height - 4}`}
            fill={color} stroke={lighten(color)} strokeWidth={1.5}
          />
          {(() => { const lines = (label || '').split('\n'); return (
            <text x={cx} y={labelY} textAnchor="middle" fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace">
              {lines.map((line, i) => (
                <tspan key={i} x={cx} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
              ))}
            </text>
          ); })()}
        </g>
      )
    }

    case 'circle': {
      const cx = x + width / 2
      const cy = y + height / 2
      const r = Math.min(width, height) / 2
      const circLines = (label || '').split('\n')
      return (
        <g key={id}>
          <circle cx={cx} cy={cy} r={r} fill={color} stroke={lighten(color)} strokeWidth={1.5} />
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
            fill="#c9d1d9" fontSize="var(--app-font-size)" fontFamily="monospace"
            style={{ pointerEvents: 'none', userSelect: 'none' }}>
            {circLines.map((line, i) => (
              <tspan
                key={i}
                x={cx}
                dy={i === 0 ? `${-(circLines.length - 1) * 0.65}em` : '1.3em'}
              >
                {line || ' '}
              </tspan>
            ))}
          </text>
        </g>
      )
    }

    case 'note': {
      const lines = (label || '').split('\n')
      const padTop = 12
      return (
        <g key={id}>
          {/* Transparent fill, dashed border */}
          <rect
            x={x} y={y} width={width} height={height} rx={4}
            fill="none"
            stroke={lighten(color)}
            strokeWidth={1.2}
            strokeDasharray="6 3"
          />
          {/* Multi-line label — top-left aligned with padding */}
          <text
            x={x + 10} y={y + padTop + 4}
            textAnchor="start"
            fill="#8899aa"
            fontSize="var(--app-font-size)"
            fontFamily="monospace"
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            {lines.map((line, i) => (
              <tspan key={i} x={x + 10} dy={i === 0 ? 0 : '1.3em'}>{line || ' '}</tspan>
            ))}
          </text>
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
