import { getAnchorPoints, getEdgePath } from '../utils/geometry'

export default function DraftEdge({ draftEdge, nodes }) {
  if (!draftEdge) return null
  const fromNode = nodes.find(n => n.id === draftEdge.fromNodeId)
  if (!fromNode) return null

  const anchors = getAnchorPoints(fromNode)
  const from = anchors[draftEdge.fromAnchor]
  const to = { x: draftEdge.mouseX, y: draftEdge.mouseY }

  // For the mouse endpoint, use the opposite direction of the fromAnchor as a reasonable default
  const OPPOSITE = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }
  const toAnchor = OPPOSITE[draftEdge.fromAnchor]

  const d = getEdgePath(from, draftEdge.fromAnchor, to, toAnchor)

  return (
    <g style={{ pointerEvents: 'none' }}>
      <path d={d} fill="none" stroke="#4a9eff" strokeWidth={1.5} strokeDasharray="6 3" />
      <circle cx={to.x} cy={to.y} r={4} fill="#4a9eff" />
    </g>
  )
}
