import { useRef } from 'react'

export default function NotesPanel({ visible, notesCollapsed, text, position, dispatch }) {
  if (!visible) return null

  const dragRef = useRef(null)

  function onDragHandleMouseDown(e) {
    e.preventDefault()
    dragRef.current = { mx: e.clientX, my: e.clientY, ox: position.x, oy: position.y }
    window.addEventListener('mousemove', onDragMove)
    window.addEventListener('mouseup', onDragUp, { once: true })
  }

  function onDragMove(e) {
    if (!dragRef.current) return
    dispatch({ type: 'SET_NOTES_POSITION', position: {
      x: dragRef.current.ox + e.clientX - dragRef.current.mx,
      y: dragRef.current.oy + e.clientY - dragRef.current.my,
    }})
  }

  function onDragUp() {
    dragRef.current = null
    window.removeEventListener('mousemove', onDragMove)
  }

  return (
    <div className={`notes-panel ${notesCollapsed ? 'notes-panel--collapsed' : ''}`}
      style={{ left: position.x, top: position.y }}>
      {/* Title bar */}
      <div className="notes-panel__bar" onMouseDown={onDragHandleMouseDown}>
        <span className="notes-panel__drag-handle">⠿</span>
        <span className="notes-panel__title">Notes</span>
        <button
          className="notes-panel__toggle"
          onClick={() => dispatch({ type: 'SET_NOTES_COLLAPSED', collapsed: !notesCollapsed })}
        >
          {notesCollapsed ? '+' : '−'}
        </button>
      </div>
      {/* Body */}
      {!notesCollapsed && (
        <textarea
          className="notes-panel__textarea"
          value={text}
          onChange={e => dispatch({ type: 'SET_NOTES_TEXT', text: e.target.value })}
          placeholder="Requirements, NFRs, estimates..."
        />
      )}
    </div>
  )
}
