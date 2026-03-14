import { useRef, useState } from 'react'
import { renderShape } from '../shapes'
import { getAnchorPoints, clientToSvg } from '../utils/geometry'
import ColorPalette from './ColorPalette'

const RESIZE_HANDLES = [
  { id: 'nw', cx: 0,   cy: 0   }, { id: 'n',  cx: 0.5, cy: 0   }, { id: 'ne', cx: 1,   cy: 0   },
  { id: 'e',  cx: 1,   cy: 0.5 }, { id: 'se', cx: 1,   cy: 1   }, { id: 's',  cx: 0.5, cy: 1   },
  { id: 'sw', cx: 0,   cy: 1   }, { id: 'w',  cx: 0,   cy: 0.5 },
]

export default function Node({ node, isSelected, isMultiSelected, dispatch, svgRef, viewBox, onAnchorDragStart, onGroupDragStart, onMultiColorSelect, drawingStyle }) {
  const { id, x, y, width, height } = node
  const dragStart = useRef(null)
  const resizeStart = useRef(null)
  const [hovering, setHovering] = useState(false)
  const anchors = getAnchorPoints(node)
  const showAnchors = (hovering || isSelected) && !isMultiSelected

  // Show color palette above node (flip below if near top)
  const paletteBelow = y - viewBox.y < 40

  function toSvg(e) {
    return clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), viewBox)
  }

  function onBodyMouseDown(e) {
    if (e.button !== 0) return
    e.stopPropagation()
    if (isMultiSelected && onGroupDragStart) {
      onGroupDragStart(e, id)
      return  // keep multi-selection active, don't change selected
    }
    dispatch({ type: 'SET_SELECTED', selected: { kind: 'node', id } })
    dragStart.current = { mx: e.clientX, my: e.clientY, ox: x, oy: y }
    window.addEventListener('mousemove', onDragMove)
    window.addEventListener('mouseup', onDragUp, { once: true })
  }

  function onDragMove(e) {
    if (!dragStart.current) return
    const dx = e.clientX - dragStart.current.mx
    const dy = e.clientY - dragStart.current.my
    // Convert pixel delta to SVG coords using current scale
    const rect = svgRef.current.getBoundingClientRect()
    const scaleX = viewBox.width / rect.width
    const scaleY = viewBox.height / rect.height
    dispatch({ type: 'UPDATE_NODE', id, patch: { x: dragStart.current.ox + dx * scaleX, y: dragStart.current.oy + dy * scaleY } })
  }

  function onDragUp() {
    dragStart.current = null
    window.removeEventListener('mousemove', onDragMove)
  }

  function onResizeMouseDown(e, handleId) {
    e.stopPropagation()
    resizeStart.current = { svgPos: toSvg(e), node: { ...node }, handleId }
    window.addEventListener('mousemove', onResizeMove)
    window.addEventListener('mouseup', onResizeUp, { once: true })
  }

  function onResizeMove(e) {
    if (!resizeStart.current) return
    const { svgPos, node: orig, handleId } = resizeStart.current
    const cur = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), viewBox)
    const dx = cur.x - svgPos.x, dy = cur.y - svgPos.y
    let { x: nx, y: ny, width: nw, height: nh } = orig

    if (handleId.includes('e')) nw = Math.max(40, orig.width + dx)
    if (handleId.includes('w')) { nx = orig.x + dx; nw = Math.max(40, orig.width - dx) }
    if (handleId.includes('s')) nh = Math.max(30, orig.height + dy)
    if (handleId.includes('n')) { ny = orig.y + dy; nh = Math.max(30, orig.height - dy) }

    dispatch({ type: 'UPDATE_NODE', id, patch: { x: nx, y: ny, width: nw, height: nh } })
  }

  function onResizeUp() {
    resizeStart.current = null
    window.removeEventListener('mousemove', onResizeMove)
  }

  function onDoubleClick(e) {
    e.stopPropagation()
    dispatch({ type: 'EDIT_NODE_LABEL', id })
  }

  return (
    <g
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={e => e.stopPropagation()}
    >
      {/* Shape */}
      <g
        onMouseDown={onBodyMouseDown}
        onDoubleClick={onDoubleClick}
        style={{ cursor: 'move' }}
      >
        {renderShape(node, drawingStyle)}
      </g>

      {/* Selection outline */}
      {isSelected && (
        <rect x={x - 2} y={y - 2} width={width + 4} height={height + 4} rx={node.type === 'note' ? 0 : 5}
          fill="none" stroke="#4a9eff" strokeWidth={1.5} strokeDasharray="4 2"
          style={{ pointerEvents: 'none' }} />
      )}

      {/* Multi-selection outline */}
      {isMultiSelected && (
        <rect x={x - 2} y={y - 2} width={width + 4} height={height + 4} rx={node.type === 'note' ? 0 : 5}
          fill="rgba(74,158,255,0.06)" stroke="#4a9eff" strokeWidth={1.5} strokeDasharray="4 2"
          style={{ pointerEvents: 'none' }} />
      )}

      {/* Resize handles (shown when selected) */}
      {isSelected && RESIZE_HANDLES.map(h => (
        <rect
          key={h.id}
          className="resize-handle"
          x={x + h.cx * width - 4}
          y={y + h.cy * height - 4}
          width={8} height={8} rx={2}
          fill="#4a9eff" stroke="#0d1117" strokeWidth={1}
          style={{ cursor: getCursor(h.id) }}
          onMouseDown={e => onResizeMouseDown(e, h.id)}
        />
      ))}

      {/* Anchor handles (shown on hover or selected) */}
      {showAnchors && Object.entries(anchors).map(([name, pt]) => (
        <circle
          key={name}
          cx={pt.x} cy={pt.y} r={5}
          fill="#4a9eff" stroke="#0d1117" strokeWidth={1.5}
          style={{ cursor: 'crosshair' }}
          onMouseDown={e => { e.stopPropagation(); onAnchorDragStart && onAnchorDragStart(e, id, name) }}
        />
      ))}

      {/* Color palette (single selected, or hovering a multi-selected node) */}
      {(isSelected || (isMultiSelected && hovering)) && (
        <ColorPalette
          nodeX={x} nodeY={y} nodeWidth={width}
          currentColor={node.color}
          flipBelow={paletteBelow}
          onSelect={color => {
            if (isMultiSelected && onMultiColorSelect) {
              onMultiColorSelect(color)
            } else {
              dispatch({ type: 'UPDATE_NODE', id, patch: { color } })
            }
          }}
        />
      )}
    </g>
  )
}

function getCursor(handleId) {
  const map = { nw: 'nw-resize', n: 'n-resize', ne: 'ne-resize', e: 'e-resize',
                 se: 'se-resize', s: 's-resize', sw: 'sw-resize', w: 'w-resize' }
  return map[handleId] ?? 'pointer'
}
