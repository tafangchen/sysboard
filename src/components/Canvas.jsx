import { useLayoutEffect, useState } from 'react'

export default function Canvas({ viewBoxOffset, children, svgRef, onSizeChange, onDoubleClick, onClick, cursor = 'default', onMouseDown, onMouseMove, onMouseUp }) {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight - 40 })

  useLayoutEffect(() => {
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      setSize({ width, height })
      if (onSizeChange) onSizeChange({ width, height })
    })
    if (svgRef.current) ro.observe(svgRef.current)
    return () => ro.disconnect()
  }, [svgRef, onSizeChange])

  const { x, y } = viewBoxOffset

  return (
    <svg
      ref={svgRef}
      className="canvas"
      style={{ cursor }}
      viewBox={`${x} ${y} ${size.width} ${size.height}`}
      width="100%"
      height="100%"
      onDoubleClick={onDoubleClick}
      onClick={onClick}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
    >
      {/* Dot grid */}
      <defs>
        <pattern id="dot-grid" width={20} height={20} patternUnits="userSpaceOnUse"
          patternTransform={`translate(${-x % 20},${-y % 20})`}>
          <circle cx={10} cy={10} r={0.8} fill="#222" />
        </pattern>
        <marker id="arrowhead" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#666" />
        </marker>
        <marker id="arrowhead-selected" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#4a9eff" />
        </marker>
        <marker id="arrowhead-start" markerWidth={8} markerHeight={8} refX={2} refY={3} orient="auto-start-reverse">
          <path d="M0,0 L0,6 L8,3 z" fill="#666" />
        </marker>
        <marker id="arrowhead-start-selected" markerWidth={8} markerHeight={8} refX={2} refY={3} orient="auto-start-reverse">
          <path d="M0,0 L0,6 L8,3 z" fill="#4a9eff" />
        </marker>
      </defs>
      <rect x={x} y={y} width="100%" height="100%" fill="#0d1117" />
      <rect x={x} y={y} width="100%" height="100%" fill="url(#dot-grid)" />
      {children}
    </svg>
  )
}
