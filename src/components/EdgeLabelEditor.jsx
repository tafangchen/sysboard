import { useEffect, useRef } from 'react'
import { getAnchorPoints } from '../utils/geometry'

export default function EdgeLabelEditor({ edge, fromNode, toNode, viewBox, svgRef, onCommit }) {
  const ref = useRef(null)

  useEffect(() => { ref.current?.focus(); ref.current?.select() }, [])

  if (!svgRef.current) return null

  const fromAnchors = getAnchorPoints(fromNode)
  const toAnchors   = getAnchorPoints(toNode)
  const from = fromAnchors[edge.fromAnchor]
  const to   = toAnchors[edge.toAnchor]
  const mid  = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }

  const svgRect = svgRef.current.getBoundingClientRect()
  const scaleX  = svgRect.width  / viewBox.width
  const scaleY  = svgRect.height / viewBox.height

  const left = svgRect.left + (mid.x - viewBox.x) * scaleX - 60
  const top  = svgRect.top  + (mid.y - viewBox.y) * scaleY - 28

  return (
    <input
      ref={ref}
      defaultValue={edge.label}
      onKeyDown={e => {
        if (e.key === 'Enter') { e.preventDefault(); onCommit(ref.current.value) }
        if (e.key === 'Escape') onCommit(edge.label)
        e.stopPropagation()
      }}
      onBlur={e => onCommit(e.target.value)}
      style={{
        position: 'fixed', left, top, width: 120,
        background: 'rgba(13,17,23,0.95)', color: '#c9d1d9',
        border: '1.5px solid #4a9eff', borderRadius: 4, outline: 'none',
        font: 'var(--app-font-size) monospace', padding: '2px 6px', zIndex: 100,
        textAlign: 'center',
      }}
    />
  )
}
