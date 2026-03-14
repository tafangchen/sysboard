import { useReducer, useEffect, useRef, useState } from 'react'
import { appReducer, initialState, createNode, saveToStorage, clearStorage, serializeLayout } from './state'
import { clientToSvg } from './utils/geometry'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useArrowCreation } from './hooks/useArrowCreation'
import { usePanning } from './hooks/usePanning'
import TopBar from './components/TopBar'
import Canvas from './components/Canvas'
import Node from './components/Node'
import Edge from './components/Edge'
import DraftEdge from './components/DraftEdge'
import LabelEditor from './components/LabelEditor'
import EdgeLabelEditor from './components/EdgeLabelEditor'
import NotesPanel from './components/NotesPanel'

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const svgRef = useRef(null)
  const canvasSizeRef = useRef({ width: window.innerWidth, height: window.innerHeight - 40 })
  const [editingNodeId, setEditingNodeId] = useState(null)
  const [editingEdgeId, setEditingEdgeId] = useState(null)

  // Multi-selection state
  const [selectedIds, setSelectedIds] = useState([])
  const [selectionRect, setSelectionRect] = useState(null)
  const selectionStartRef = useRef(null)
  const didSelectionDragRef = useRef(false)

  // Apply global font size CSS variable
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', state.fontSize + 'px')
  }, [state.fontSize])

  // Auto-save to localStorage on every state change
  useEffect(() => { saveToStorage(state) }, [state])

  const importRef = useRef(null)

  function handleExport() {
    const blob = new Blob([serializeLayout(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `system-design-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result)
        dispatch({ type: 'IMPORT_STATE', data })
      } catch { alert('Invalid layout file.') }
    }
    reader.readAsText(file)
    e.target.value = ''   // allow re-importing same file
  }

  function handleReset() {
    if (!confirm('Reset the canvas? This will clear all shapes and arrows.')) return
    clearStorage()
    dispatch({ type: 'RESET_STATE' })
  }

  function getViewBox() {
    return { x: state.viewBoxOffset.x, y: state.viewBoxOffset.y,
             width: canvasSizeRef.current.width, height: canvasSizeRef.current.height }
  }

  // Intercept UI-only actions before forwarding to reducer
  function handleDispatch(action) {
    if (action.type === 'EDIT_NODE_LABEL') { setEditingNodeId(action.id); return }
    if (action.type === 'EDIT_EDGE_LABEL') { setEditingEdgeId(action.id); return }
    // Clicking a single node clears multi-selection
    if (action.type === 'SET_SELECTED') setSelectedIds([])
    dispatch(action)
  }

  // Keyboard shortcuts
  useKeyboardShortcuts(state, dispatch, selectedIds, setSelectedIds)

  // Arrow creation hook
  const { onAnchorDragStart } = useArrowCreation(state, dispatch, svgRef, getViewBox)

  // Panning hook
  const panning = usePanning(svgRef, dispatch)

  // Group drag — moves all nodes in selectedIds together
  function onGroupDragStart(e, nodeId) {
    if (e.button !== 0) return
    const vb = getViewBox()
    const startX = e.clientX, startY = e.clientY
    const startPositions = state.nodes
      .filter(n => selectedIds.includes(n.id))
      .map(n => ({ id: n.id, ox: n.x, oy: n.y }))

    function onMove(ev) {
      if (!svgRef.current) return
      const rect = svgRef.current.getBoundingClientRect()
      const scaleX = vb.width / rect.width
      const scaleY = vb.height / rect.height
      const dx = (ev.clientX - startX) * scaleX
      const dy = (ev.clientY - startY) * scaleY
      dispatch({
        type: 'MOVE_NODES',
        patches: startPositions.map(p => ({ id: p.id, x: p.ox + dx, y: p.oy + dy })),
      })
    }

    function onUp() { window.removeEventListener('mousemove', onMove) }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp, { once: true })
  }

  function onCanvasDoubleClick(e) {
    if (state.pendingNodeType) return
    const vb = getViewBox()
    const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
    const node = createNode('rect', pt.x, pt.y)
    dispatch({ type: 'ADD_NODE', node })
    setEditingNodeId(node.id)
  }

  function onCanvasClick(e) {
    if (state.pendingNodeType) {
      const vb = getViewBox()
      const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
      const node = createNode(state.pendingNodeType, pt.x, pt.y)
      dispatch({ type: 'ADD_NODE', node })
      dispatch({ type: 'SET_PENDING_NODE_TYPE', pendingNodeType: null })
      setEditingNodeId(node.id)
    } else if (didSelectionDragRef.current) {
      // click fires after mouseup on a drag — don't clear the selection we just made
      didSelectionDragRef.current = false
    } else {
      dispatch({ type: 'SET_SELECTED', selected: null })
      setSelectedIds([])
    }
  }

  function onCanvasMouseDown(e) {
    if (e.button !== 0) return
    panning.onMouseDown(e, state.viewBoxOffset)
    // Start selection rect only when not panning and not in placement mode
    if (!panning.isSpaceDown() && !state.pendingNodeType) {
      const vb = getViewBox()
      const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
      selectionStartRef.current = pt
      setSelectionRect(null)
    }
  }

  function onCanvasMouseMove(e) {
    panning.onMouseMove(e, canvasSizeRef.current)
    if (selectionStartRef.current) {
      const vb = getViewBox()
      const pt = clientToSvg(e.clientX, e.clientY, svgRef.current.getBoundingClientRect(), vb)
      const x = Math.min(selectionStartRef.current.x, pt.x)
      const y = Math.min(selectionStartRef.current.y, pt.y)
      const w = Math.abs(pt.x - selectionStartRef.current.x)
      const h = Math.abs(pt.y - selectionStartRef.current.y)
      if (w > 4 || h > 4) { setSelectionRect({ x, y, width: w, height: h }); didSelectionDragRef.current = true }
    }
  }

  function onCanvasMouseUp(e) {
    panning.onMouseUp()
    if (selectionStartRef.current) {
      if (selectionRect) {
        const ids = state.nodes
          .filter(n =>
            n.x < selectionRect.x + selectionRect.width &&
            n.x + n.width > selectionRect.x &&
            n.y < selectionRect.y + selectionRect.height &&
            n.y + n.height > selectionRect.y
          )
          .map(n => n.id)
        if (ids.length > 0) {
          setSelectedIds(ids)
          dispatch({ type: 'SET_SELECTED', selected: null })
        }
      }
      selectionStartRef.current = null
      setSelectionRect(null)
    }
  }

  return (
    <div className={`app ${state.drawingStyle === 'handwritten' ? 'handwritten' : ''}`}>
      <TopBar
        fontSize={state.fontSize}
        onFontSizeChange={size => dispatch({ type: 'SET_FONT_SIZE', fontSize: size })}
        onToggleNotes={() => dispatch({ type: 'SET_NOTES_VISIBLE', visible: !state.notesVisible })}
        drawingStyle={state.drawingStyle}
        onStyleChange={style => dispatch({ type: 'SET_DRAWING_STYLE', drawingStyle: style })}
        onExport={handleExport}
        onImport={() => importRef.current?.click()}
        onReset={handleReset}
      />
      <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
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
        {/* Edges (below nodes) */}
        {state.edges.map(edge => {
          const from = state.nodes.find(n => n.id === edge.fromNodeId)
          const to   = state.nodes.find(n => n.id === edge.toNodeId)
          if (!from || !to) return null
          return (
            <Edge key={edge.id} edge={edge} fromNode={from} toNode={to}
              isSelected={state.selected?.id === edge.id}
              dispatch={handleDispatch} svgRef={svgRef} viewBox={getViewBox()}
              drawingStyle={state.drawingStyle} />
          )
        })}
        {/* Draft edge */}
        <DraftEdge draftEdge={state.draftEdge} nodes={state.nodes} />
        {/* Nodes (above edges) */}
        {state.nodes.map(node => (
          <Node key={node.id} node={node}
            isSelected={state.selected?.id === node.id}
            isMultiSelected={selectedIds.includes(node.id)}
            dispatch={handleDispatch} svgRef={svgRef} viewBox={getViewBox()}
            onAnchorDragStart={onAnchorDragStart}
            onGroupDragStart={selectedIds.length > 1 ? onGroupDragStart : undefined}
            onMultiColorSelect={color =>
              dispatch({ type: 'UPDATE_NODES', patches: selectedIds.map(id => ({ id, patch: { color } })) })
            }
            drawingStyle={state.drawingStyle}
          />
        ))}
        {/* Selection rectangle */}
        {selectionRect && selectionRect.width > 4 && selectionRect.height > 4 && (
          <rect
            x={selectionRect.x} y={selectionRect.y}
            width={selectionRect.width} height={selectionRect.height}
            fill="rgba(74,158,255,0.08)" stroke="#4a9eff" strokeWidth={1}
            strokeDasharray="4 2" style={{ pointerEvents: 'none' }}
          />
        )}
      </Canvas>

      {/* Inline label editor */}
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

      {/* Inline edge label editor */}
      {editingEdgeId && (() => {
        const edge = state.edges.find(e => e.id === editingEdgeId)
        const fromNode = edge && state.nodes.find(n => n.id === edge.fromNodeId)
        const toNode   = edge && state.nodes.find(n => n.id === edge.toNodeId)
        if (!edge || !fromNode || !toNode) return null
        return (
          <EdgeLabelEditor
            edge={edge} fromNode={fromNode} toNode={toNode}
            viewBox={getViewBox()} svgRef={svgRef}
            onCommit={label => {
              dispatch({ type: 'UPDATE_EDGE', id: edge.id, patch: { label } })
              setEditingEdgeId(null)
            }}
          />
        )
      })()}

      <NotesPanel
        visible={state.notesVisible}
        notesCollapsed={state.notesCollapsed}
        text={state.notesText}
        position={state.notesPosition}
        size={state.notesSize}
        dispatch={dispatch}
      />
    </div>
  )
}
