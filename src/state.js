export const NODE_DEFAULTS = {
  rect:   { width: 140, height: 50  },
  circle: { width: 80,  height: 80  },
  note:   { width: 160, height: 100 },
}

export const DEFAULT_COLOR = '#2a2a2a'

const NODE_DEFAULT_COLORS = {
  note: '#1a2332',
}

export function createNode(type, x, y) {
  const { width, height } = NODE_DEFAULTS[type] ?? { width: 120, height: 60 }
  return {
    id: crypto.randomUUID(),
    type,
    x: x - width / 2,
    y: y - height / 2,
    width,
    height,
    color: NODE_DEFAULT_COLORS[type] ?? DEFAULT_COLOR,
    label: '',
  }
}

const STORAGE_KEY = 'sdt-layout'

// Fields persisted to localStorage / exported to file
const PERSIST_KEYS = ['nodes', 'edges', 'fontSize', 'drawingStyle', 'notesText', 'notesVisible', 'notesCollapsed', 'notesPosition', 'notesSize']

const BASE_STATE = {
  nodes: [],
  edges: [],
  selected: null,
  draftEdge: null,
  pendingNodeType: null,
  viewBoxOffset: { x: 0, y: 0 },
  fontSize: 20,
  notesText: '',
  notesVisible: false,
  notesCollapsed: false,
  notesPosition: { x: typeof window !== 'undefined' ? window.innerWidth - 230 : 800, y: 24 },
  notesSize: { width: 200, height: 150 },
  drawingStyle: 'handwritten',
  undoStack: [],
  redoStack: [],
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const saved = JSON.parse(raw)
    return Object.fromEntries(PERSIST_KEYS.filter(k => k in saved).map(k => [k, saved[k]]))
  } catch { return {} }
}

export function serializeLayout(state) {
  return JSON.stringify({ version: 1, ...Object.fromEntries(PERSIST_KEYS.map(k => [k, state[k]])) }, null, 2)
}

export function saveToStorage(state) {
  try { localStorage.setItem(STORAGE_KEY, serializeLayout(state)) } catch {}
}

export function clearStorage() {
  try { localStorage.removeItem(STORAGE_KEY) } catch {}
}

export const initialState = { ...BASE_STATE, ...loadSaved() }

// Actions that mutate diagram state and should be undoable
const UNDOABLE = new Set([
  'ADD_NODE', 'UPDATE_NODE', 'DELETE_NODE',
  'ADD_EDGE', 'UPDATE_EDGE', 'DELETE_EDGE',
  'MOVE_NODES', 'DELETE_NODES', 'UPDATE_NODES',
])

// Returns the restorable portion of state (without the undo/redo stacks themselves)
function snapshot(state) {
  const { undoStack, redoStack, ...rest } = state
  return rest
}

// Core reducer — handles all actions except UNDO/REDO
function coreReducer(state, action) {
  switch (action.type) {
    case 'ADD_NODE':
      return {
        ...state,
        nodes: [...state.nodes, action.node],
        selected: { kind: 'node', id: action.node.id },
      }

    case 'UPDATE_NODE':
      return {
        ...state,
        nodes: state.nodes.map(n => n.id === action.id ? { ...n, ...action.patch } : n),
      }

    case 'DELETE_NODE':
      return {
        ...state,
        nodes: state.nodes.filter(n => n.id !== action.id),
        edges: state.edges.filter(e => e.fromNodeId !== action.id && e.toNodeId !== action.id),
        selected: state.selected?.id === action.id ? null : state.selected,
      }

    case 'ADD_EDGE':
      return { ...state, edges: [...state.edges, action.edge], draftEdge: null }

    case 'UPDATE_EDGE':
      return {
        ...state,
        edges: state.edges.map(e => e.id === action.id ? { ...e, ...action.patch } : e),
      }

    case 'DELETE_EDGE':
      return {
        ...state,
        edges: state.edges.filter(e => e.id !== action.id),
        selected: state.selected?.id === action.id ? null : state.selected,
      }

    case 'SET_SELECTED':
      return { ...state, selected: action.selected }

    case 'SET_DRAFT_EDGE':
      return { ...state, draftEdge: action.draftEdge }

    case 'SET_PENDING_NODE_TYPE':
      return { ...state, pendingNodeType: action.pendingNodeType }

    case 'SET_VIEW_BOX_OFFSET':
      return { ...state, viewBoxOffset: action.offset }

    case 'SET_FONT_SIZE':
      return { ...state, fontSize: Math.max(10, Math.min(20, action.fontSize)) }

    case 'SET_NOTES_TEXT':
      return { ...state, notesText: action.text }

    case 'SET_NOTES_VISIBLE':
      return { ...state, notesVisible: action.visible }

    case 'SET_NOTES_COLLAPSED':
      return { ...state, notesCollapsed: action.collapsed }

    case 'SET_NOTES_POSITION':
      return { ...state, notesPosition: action.position }

    case 'SET_NOTES_SIZE':
      return { ...state, notesSize: action.size }

    case 'SET_DRAWING_STYLE':
      return { ...state, drawingStyle: action.drawingStyle }

    case 'RESET_STATE':
      return { ...BASE_STATE }

    case 'IMPORT_STATE':
      return { ...BASE_STATE, ...Object.fromEntries(PERSIST_KEYS.filter(k => k in action.data).map(k => [k, action.data[k]])) }

    case 'MOVE_NODES':
      return {
        ...state,
        nodes: state.nodes.map(n => {
          const patch = action.patches.find(p => p.id === n.id)
          return patch ? { ...n, x: patch.x, y: patch.y } : n
        }),
      }

    case 'DELETE_NODES':
      return {
        ...state,
        nodes: state.nodes.filter(n => !action.ids.includes(n.id)),
        edges: state.edges.filter(e => !action.ids.includes(e.fromNodeId) && !action.ids.includes(e.toNodeId)),
      }

    case 'UPDATE_NODES':
      return {
        ...state,
        nodes: state.nodes.map(n => {
          const p = action.patches.find(p => p.id === n.id)
          return p ? { ...n, ...p.patch } : n
        }),
      }

    default:
      return state
  }
}

export function appReducer(state, action) {
  // Undo
  if (action.type === 'UNDO') {
    if (state.undoStack.length === 0) return state
    const prev = state.undoStack[state.undoStack.length - 1]
    return {
      ...prev,
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [snapshot(state), ...state.redoStack].slice(0, 50),
    }
  }

  // Redo
  if (action.type === 'REDO') {
    if (state.redoStack.length === 0) return state
    const next = state.redoStack[0]
    return {
      ...next,
      undoStack: [...state.undoStack, snapshot(state)].slice(-50),
      redoStack: state.redoStack.slice(1),
    }
  }

  // For undoable actions: snapshot current state before applying change
  const isUndoable = UNDOABLE.has(action.type)
  const newUndoStack = isUndoable
    ? [...state.undoStack, snapshot(state)].slice(-50)
    : state.undoStack
  const newRedoStack = isUndoable ? [] : state.redoStack

  const next = coreReducer(state, action)
  return { ...next, undoStack: newUndoStack, redoStack: newRedoStack }
}
