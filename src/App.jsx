import { useReducer, useEffect, useRef, useState } from 'react'
import { appReducer, initialState, createNode } from './state'
import { clientToSvg } from './utils/geometry'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import TopBar from './components/TopBar'
import Canvas from './components/Canvas'
import Node from './components/Node'
import LabelEditor from './components/LabelEditor'

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const svgRef = useRef(null)
  const canvasSizeRef = useRef({ width: window.innerWidth, height: window.innerHeight - 40 })
  const [editingNodeId, setEditingNodeId] = useState(null)

  // Apply global font size CSS variable
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', state.fontSize + 'px')
  }, [state.fontSize])

  function getViewBox() {
    return { x: state.viewBoxOffset.x, y: state.viewBoxOffset.y,
             width: canvasSizeRef.current.width, height: canvasSizeRef.current.height }
  }

  // Intercept UI-only actions before forwarding to reducer
  function handleDispatch(action) {
    if (action.type === 'EDIT_NODE_LABEL') { setEditingNodeId(action.id); return }
    dispatch(action)
  }

  // Keyboard shortcuts
  useKeyboardShortcuts(state, dispatch)

  function onCanvasDoubleClick(e) {
    if (state.pendingNodeType) return  // placement mode handled by onClick
    const vb = getViewBox()
    const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
    const node = createNode('rect', pt.x, pt.y)
    dispatch({ type: 'ADD_NODE', node })
    setEditingNodeId(node.id)  // immediately open label editor
  }

  function onCanvasClick(e) {
    if (state.pendingNodeType) {
      // Place shape
      const vb = getViewBox()
      const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
      const node = createNode(state.pendingNodeType, pt.x, pt.y)
      dispatch({ type: 'ADD_NODE', node })
      dispatch({ type: 'SET_PENDING_NODE_TYPE', pendingNodeType: null })
      setEditingNodeId(node.id)  // immediately open label editor
    } else {
      // Deselect
      dispatch({ type: 'SET_SELECTED', selected: null })
    }
  }

  // Pan handlers — logic filled in Task 12
  function onCanvasMouseDown(e) { /* pan start — Task 12 */ }
  function onCanvasMouseMove(e) { /* pan move — Task 12 */ }
  function onCanvasMouseUp(e) { /* pan end — Task 12 */ }

  return (
    <div className="app">
      <TopBar
        fontSize={state.fontSize}
        onFontSizeChange={size => dispatch({ type: 'SET_FONT_SIZE', fontSize: size })}
        onToggleNotes={() => dispatch({ type: 'SET_NOTES_VISIBLE', visible: !state.notesVisible })}
      />
      <Canvas
        svgRef={svgRef}
        viewBoxOffset={state.viewBoxOffset}
        onDoubleClick={onCanvasDoubleClick}
        onClick={onCanvasClick}
        cursor={state.pendingNodeType ? 'crosshair' : 'default'}
        onMouseDown={onCanvasMouseDown}
        onMouseMove={onCanvasMouseMove}
        onMouseUp={onCanvasMouseUp}
        onSizeChange={size => { canvasSizeRef.current = size }}
      >
        {state.nodes.map(node => (
          <Node key={node.id} node={node}
            isSelected={state.selected?.id === node.id}
            dispatch={handleDispatch} svgRef={svgRef} viewBox={getViewBox()} />
        ))}
      </Canvas>

      {/* Inline label editor (HTML overlay above SVG) */}
      {editingNodeId && (() => {
        const node = state.nodes.find(n => n.id === editingNodeId)
        if (!node) return null
        return (
          <LabelEditor node={node} viewBox={getViewBox()} svgRef={svgRef}
            onCommit={label => {
              dispatch({ type: 'UPDATE_NODE', id: node.id, patch: { label } })
              setEditingNodeId(null)
            }} />
        )
      })()}
    </div>
  )
}
