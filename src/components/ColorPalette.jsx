const COLORS = [
  { value: '#ffffff', border: '#aaaaaa' },
  { value: '#1e3a5f', border: '#4a9eff' },
  { value: '#2d4a1e', border: '#5cb85c' },
  { value: '#4a1e1e', border: '#e05c5c' },
  { value: '#3a2d1e', border: '#e0a050' },
  { value: '#2d1e4a', border: '#9b59b6' },
  { value: '#2a2a2a', border: '#888888' },
]
const SWATCH = 14, GAP = 4
const PALETTE_W = COLORS.length * (SWATCH + GAP) - GAP + 8
const PALETTE_H = 22

export default function ColorPalette({ nodeX, nodeY, nodeWidth, currentColor, flipBelow, onSelect }) {
  const px = nodeX + nodeWidth / 2 - PALETTE_W / 2
  const py = flipBelow ? nodeY + 4 : nodeY - PALETTE_H - 6

  return (
    <g style={{ pointerEvents: 'all' }}>
      <rect x={px} y={py} width={PALETTE_W} height={PALETTE_H} rx={4} fill="#1a1a1a" stroke="#444" strokeWidth={0.8} />
      {COLORS.map((c, i) => (
        <circle
          key={c.value}
          cx={px + 4 + i * (SWATCH + GAP) + SWATCH / 2}
          cy={py + PALETTE_H / 2}
          r={SWATCH / 2}
          fill={c.value}
          stroke={currentColor === c.value ? c.border : 'transparent'}
          strokeWidth={2}
          style={{ cursor: 'pointer' }}
          onClick={e => { e.stopPropagation(); onSelect(c.value) }}
        />
      ))}
    </g>
  )
}
