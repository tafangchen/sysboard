import { useRef, useEffect } from 'react'

/**
 * Hook that provides Space+drag pan logic for the canvas.
 * Space key tracked via keydown/keyup events.
 * Mouse handlers are returned and wired up in App.jsx.
 */
export function usePanning(svgRef, dispatch) {
  const isPanning = useRef(false)
  const spaceDown = useRef(false)
  const panStart = useRef(null)

  useEffect(() => {
    function onKeyDown(e) {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.code === 'Space') {
        e.preventDefault()
        spaceDown.current = true
        document.body.style.cursor = 'grab'
      }
    }

    function onKeyUp(e) {
      if (e.code === 'Space') {
        spaceDown.current = false
        isPanning.current = false
        panStart.current = null
        document.body.style.cursor = ''
      }
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  function onMouseDown(e, viewBoxOffset) {
    if (spaceDown.current) {
      isPanning.current = true
      panStart.current = { mx: e.clientX, my: e.clientY, ox: viewBoxOffset.x, oy: viewBoxOffset.y }
      document.body.style.cursor = 'grabbing'
    }
  }

  function onMouseMove(e, canvasSize) {
    if (!isPanning.current || !panStart.current) return
    const svgRect = svgRef.current.getBoundingClientRect()
    const scaleX = canvasSize.width / svgRect.width
    const scaleY = canvasSize.height / svgRect.height
    const dx = (e.clientX - panStart.current.mx) * scaleX
    const dy = (e.clientY - panStart.current.my) * scaleY
    dispatch({ type: 'SET_VIEW_BOX_OFFSET', offset: {
      x: panStart.current.ox - dx,
      y: panStart.current.oy - dy,
    }})
  }

  function onMouseUp() {
    if (isPanning.current) {
      isPanning.current = false
      panStart.current = null
      if (spaceDown.current) document.body.style.cursor = 'grab'
    }
  }

  return { onMouseDown, onMouseMove, onMouseUp, isSpaceDown: () => spaceDown.current }
}
