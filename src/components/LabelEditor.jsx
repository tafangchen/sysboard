import { useEffect, useRef } from 'react'

/**
 * Renders an absolutely-positioned textarea over the node for inline editing.
 * Positioned using getBoundingClientRect of the SVG + the node's SVG coordinates.
 */
export default function LabelEditor({ node, viewBox, svgRef, onCommit }) {
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [])

  if (!svgRef.current) return null

  const svgRect = svgRef.current.getBoundingClientRect()
  const scaleX = svgRect.width / viewBox.width
  const scaleY = svgRect.height / viewBox.height

  const left = svgRect.left + (node.x - viewBox.x) * scaleX
  const top  = svgRect.top  + (node.y - viewBox.y) * scaleY
  const width = node.width  * scaleX
  const height = node.height * scaleY

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onCommit(ref.current.value) }
    if (e.key === 'Escape') onCommit(node.label)
    e.stopPropagation()
  }

  return (
    <textarea
      ref={ref}
      defaultValue={node.label}
      onKeyDown={onKeyDown}
      onBlur={e => onCommit(e.target.value)}
      style={{
        position: 'fixed', left, top, width, height,
        background: 'rgba(13,17,23,0.95)', color: '#c9d1d9',
        border: '1.5px solid #4a9eff', borderRadius: 4, outline: 'none',
        font: `var(--app-font-size) monospace`,
        padding: 4, resize: 'none', zIndex: 100,
        textAlign: 'center',
      }}
    />
  )
}
