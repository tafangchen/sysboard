import { clientToSvg, nearestAnchor } from '../utils/geometry'

/**
 * Hook that provides onAnchorDragStart for creating edges by dragging from anchor handles.
 */
export function useArrowCreation(state, dispatch, svgRef, getViewBox) {
  function onAnchorDragStart(e, fromNodeId, fromAnchor) {
    e.stopPropagation()
    const vb = getViewBox()

    function onMouseMove(ev) {
      const pt = clientToSvg(ev.clientX, ev.clientY, svgRef.current.getBoundingClientRect(), vb)
      dispatch({ type: 'SET_DRAFT_EDGE', draftEdge: { fromNodeId, fromAnchor, mouseX: pt.x, mouseY: pt.y } })
    }

    function onMouseUp(ev) {
      window.removeEventListener('mousemove', onMouseMove)
      dispatch({ type: 'SET_DRAFT_EDGE', draftEdge: null })

      const pt = clientToSvg(ev.clientX, ev.clientY, svgRef.current.getBoundingClientRect(), vb)
      const target = state.nodes.find(n =>
        pt.x >= n.x && pt.x <= n.x + n.width &&
        pt.y >= n.y && pt.y <= n.y + n.height &&
        n.id !== fromNodeId
      )
      if (target) {
        const toAnchor = nearestAnchor(target, pt)
        const bidirectional = ev.shiftKey
        const edge = { id: crypto.randomUUID(), fromNodeId, fromAnchor, toNodeId: target.id, toAnchor, label: '', bidirectional }
        dispatch({ type: 'ADD_EDGE', edge })
      }
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp, { once: true })
  }

  return { onAnchorDragStart }
}
