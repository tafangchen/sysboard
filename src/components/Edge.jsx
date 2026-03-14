import { getAnchorPoints, getEdgePath } from '../utils/geometry'

export default function Edge({ edge, fromNode, toNode, isSelected, dispatch, drawingStyle }) {
  const fromAnchors = getAnchorPoints(fromNode)
  const toAnchors   = getAnchorPoints(toNode)
  const from = fromAnchors[edge.fromAnchor]
  const to   = toAnchors[edge.toAnchor]
  const d = getEdgePath(from, edge.fromAnchor, to, edge.toAnchor)

  // Midpoint for label placement
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }

  function onDoubleClick(e) {
    e.stopPropagation()
    dispatch({ type: 'EDIT_EDGE_LABEL', id: edge.id })
  }

  return (
    <g>
      {/* Wide transparent hit area */}
      <path
        d={d} fill="none" stroke="transparent" strokeWidth={12}
        style={{ cursor: 'pointer' }}
        onClick={e => { e.stopPropagation(); dispatch({ type: 'SET_SELECTED', selected: { kind: 'edge', id: edge.id } }) }}
        onDoubleClick={onDoubleClick}
      />
      {/* Visible arrow */}
      <path
        d={d} fill="none"
        stroke={isSelected ? '#4a9eff' : '#666'}
        strokeWidth={drawingStyle === 'handwritten' ? 2 : 1.5}
        strokeLinecap={drawingStyle === 'handwritten' ? 'round' : undefined}
        strokeLinejoin={drawingStyle === 'handwritten' ? 'round' : undefined}
        markerEnd={isSelected ? "url(#arrowhead-selected)" : "url(#arrowhead)"}
        markerStart={edge.bidirectional ? (isSelected ? "url(#arrowhead-start-selected)" : "url(#arrowhead-start)") : undefined}
        style={{ pointerEvents: 'none' }}
      />
      {/* Label */}
      {edge.label && (
        <text
          x={mid.x} y={mid.y - 8}
          textAnchor="middle"
          fill="#c9d1d9"
          fontSize="var(--app-font-size)"
          fontFamily="var(--app-font-family)"
          style={{ pointerEvents: 'none' }}
        >
          {edge.label}
        </text>
      )}
    </g>
  )
}
