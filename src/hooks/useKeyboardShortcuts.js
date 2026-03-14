import { useEffect } from 'react'

/**
 * Global keyboard shortcut handler.
 * Handles: placement mode keys, escape, delete, duplicate, notes toggle, undo/redo.
 * Does NOT fire when focus is in an input/textarea.
 */
export function useKeyboardShortcuts(state, dispatch) {
  useEffect(() => {
    function onKeyDown(e) {
      // Don't fire shortcuts when typing in an input/textarea
      if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return

      const key = e.key.toLowerCase()

      // Undo: ⌘Z / Ctrl+Z (without shift)
      if ((e.metaKey || e.ctrlKey) && key === 'z' && !e.shiftKey) {
        e.preventDefault()
        dispatch({ type: 'UNDO' })
        return
      }

      // Redo: ⌘⇧Z / Ctrl+Y
      if ((e.metaKey || e.ctrlKey) && (key === 'y' || (key === 'z' && e.shiftKey))) {
        e.preventDefault()
        dispatch({ type: 'REDO' })
        return
      }

      // Placement mode keys (only when no modifier key)
      const PLACEMENT = { d: 'cylinder', s: 'server', c: 'cloud', m: 'computer', p: 'phone', u: 'end-user', o: 'circle' }
      if (PLACEMENT[key] && !e.metaKey && !e.ctrlKey) {
        dispatch({ type: 'SET_PENDING_NODE_TYPE', pendingNodeType: PLACEMENT[key] })
        return
      }

      // Escape: clear placement mode first, then deselect (never both at once)
      if (e.key === 'Escape') {
        if (state.pendingNodeType) {
          dispatch({ type: 'SET_PENDING_NODE_TYPE', pendingNodeType: null })
        } else {
          dispatch({ type: 'SET_SELECTED', selected: null })
        }
        return
      }

      // Delete / Backspace — remove selected node or edge
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) {
        if (state.selected.kind === 'node') dispatch({ type: 'DELETE_NODE', id: state.selected.id })
        else dispatch({ type: 'DELETE_EDGE', id: state.selected.id })
        return
      }

      // ⌘D / Ctrl+D — duplicate selected node
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && key === 'd' && state.selected?.kind === 'node') {
        e.preventDefault()
        const orig = state.nodes.find(n => n.id === state.selected.id)
        if (orig) {
          const copy = { ...orig, id: crypto.randomUUID(), x: orig.x + 20, y: orig.y + 20 }
          dispatch({ type: 'ADD_NODE', node: copy })
        }
        return
      }

      // N — toggle notes panel
      if (key === 'n') {
        dispatch({ type: 'SET_NOTES_VISIBLE', visible: !state.notesVisible })
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [state.pendingNodeType, state.selected, state.nodes, state.notesVisible, dispatch])
}
