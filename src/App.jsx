import { useReducer, useEffect, useRef } from 'react'
import { appReducer, initialState } from './state'
import TopBar from './components/TopBar'
import Canvas from './components/Canvas'

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)
  const svgRef = useRef(null)
  const canvasSizeRef = useRef({ width: window.innerWidth, height: window.innerHeight - 40 })

  // Apply global font size CSS variable
  useEffect(() => {
    document.documentElement.style.setProperty('--app-font-size', state.fontSize + 'px')
  }, [state.fontSize])

  function getViewBox() {
    return { x: state.viewBoxOffset.x, y: state.viewBoxOffset.y,
             width: canvasSizeRef.current.width, height: canvasSizeRef.current.height }
  }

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
        onSizeChange={size => { canvasSizeRef.current = size }}
      >
        {/* Nodes, edges rendered in later tasks */}
      </Canvas>
    </div>
  )
}
