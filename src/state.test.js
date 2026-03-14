import { describe, it, expect } from 'vitest'
import { appReducer, initialState, createNode } from './state'

describe('createNode', () => {
  it('creates a rect node centered on the given cursor position', () => {
    const node = createNode('rect', 100, 200)
    expect(node.type).toBe('rect')
    expect(node.x).toBe(100 - 140 / 2)   // 30
    expect(node.y).toBe(200 - 50  / 2)   // 175
    expect(node.width).toBe(140)
    expect(node.height).toBe(50)
    expect(node.color).toBe('#2a2a2a')
    expect(node.label).toBe('')
    expect(typeof node.id).toBe('string')
    expect(node.id.length).toBeGreaterThan(0)
  })
})

describe('appReducer', () => {
  it('ADD_NODE adds a node to state', () => {
    const node = createNode('rect', 50, 50)
    const next = appReducer(initialState, { type: 'ADD_NODE', node })
    expect(next.nodes).toHaveLength(1)
    expect(next.nodes[0].id).toBe(node.id)
  })

  it('DELETE_NODE removes node and its connected edges', () => {
    const node = createNode('rect', 0, 0)
    const edge = { id: 'e1', fromNodeId: node.id, fromAnchor: 'right', toNodeId: 'other', toAnchor: 'left', label: '' }
    const state = { ...initialState, nodes: [node], edges: [edge] }
    const next = appReducer(state, { type: 'DELETE_NODE', id: node.id })
    expect(next.nodes).toHaveLength(0)
    expect(next.edges).toHaveLength(0)
  })

  it('SET_SELECTED sets the selection', () => {
    const next = appReducer(initialState, { type: 'SET_SELECTED', selected: { kind: 'node', id: 'abc' } })
    expect(next.selected).toEqual({ kind: 'node', id: 'abc' })
  })

  it('SET_DRAWING_STYLE updates drawingStyle', () => {
    const next = appReducer(initialState, { type: 'SET_DRAWING_STYLE', drawingStyle: 'handwritten' })
    expect(next.drawingStyle).toBe('handwritten')
    const back = appReducer(next, { type: 'SET_DRAWING_STYLE', drawingStyle: 'clean' })
    expect(back.drawingStyle).toBe('clean')
  })

  it('DELETE_EDGE removes only the edge', () => {
    const edge = { id: 'e1', fromNodeId: 'a', fromAnchor: 'right', toNodeId: 'b', toAnchor: 'left', label: '' }
    const state = { ...initialState, edges: [edge] }
    const next = appReducer(state, { type: 'DELETE_EDGE', id: 'e1' })
    expect(next.edges).toHaveLength(0)
  })
})

describe('undo/redo', () => {
  it('ADD_NODE action pushes previous state to undoStack', () => {
    const node = createNode('rect', 50, 50)
    const next = appReducer(initialState, { type: 'ADD_NODE', node })
    expect(next.undoStack).toHaveLength(1)
    expect(next.undoStack[0].nodes).toHaveLength(0)
  })

  it('SET_SELECTED does NOT push to undoStack', () => {
    const next = appReducer(initialState, { type: 'SET_SELECTED', selected: { kind: 'node', id: 'x' } })
    expect(next.undoStack).toHaveLength(0)
  })

  it('UNDO restores previous state and pushes current to redoStack', () => {
    const node = createNode('rect', 50, 50)
    const withNode = appReducer(initialState, { type: 'ADD_NODE', node })
    const undone = appReducer(withNode, { type: 'UNDO' })
    expect(undone.nodes).toHaveLength(0)
    expect(undone.redoStack).toHaveLength(1)
    expect(undone.undoStack).toHaveLength(0)
  })

  it('REDO restores undone state', () => {
    const node = createNode('rect', 50, 50)
    const withNode = appReducer(initialState, { type: 'ADD_NODE', node })
    const undone = appReducer(withNode, { type: 'UNDO' })
    const redone = appReducer(undone, { type: 'REDO' })
    expect(redone.nodes).toHaveLength(1)
    expect(redone.redoStack).toHaveLength(0)
  })

  it('SET_DRAWING_STYLE is NOT undoable', () => {
    const next = appReducer(initialState, { type: 'SET_DRAWING_STYLE', drawingStyle: 'handwritten' })
    expect(next.undoStack).toHaveLength(0)
  })

  it('undoStack is capped at 50 entries', () => {
    let state = initialState
    for (let i = 0; i < 55; i++) {
      state = appReducer(state, { type: 'ADD_NODE', node: createNode('rect', i * 10, 0) })
    }
    expect(state.undoStack.length).toBeLessThanOrEqual(50)
  })
})
