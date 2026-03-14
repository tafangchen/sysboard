export default function TopBar({ fontSize, onFontSizeChange, onToggleNotes, drawingStyle, onStyleChange }) {
  return (
    <div className="top-bar">
      <span className="top-bar__title">⬡ System Design</span>

      <div className="top-bar__shortcuts">
        <span><b>dbl-click</b> rect</span>
        <span><b>D</b> cylinder</span>
        <span><b>S</b> server</span>
        <span><b>C</b> cloud</span>
        <span><b>M</b> pc</span>
        <span><b>P</b> phone</span>
        <span><b>U</b> user</span>
        <span><b>O</b> circle</span>
        <span><b>T</b> note</span>
        <span className="top-bar__divider">|</span>
        <span><b>⌘⇧D</b> dup</span>
        <span><b>⌫</b> delete</span>
        <span><b>Space</b> pan</span>
        <span><b>⌘Z</b> undo</span>
        <span><b>⌘⇧Z</b> redo</span>
      </div>

      <div className="top-bar__controls">
        <button onClick={() => onFontSizeChange(fontSize - 1)} disabled={fontSize <= 10}>A−</button>
        <span className="top-bar__fontsize">{fontSize}</span>
        <button onClick={() => onFontSizeChange(fontSize + 1)} disabled={fontSize >= 20}>A+</button>
        <button className="top-bar__notes-btn" onClick={onToggleNotes}>N notes</button>
        <button
          onClick={() => onStyleChange(drawingStyle === 'clean' ? 'handwritten' : 'clean')}
          title="Toggle drawing style"
        >
          {drawingStyle === 'handwritten' ? '\u270F\uFE0F sketchy' : '\u25AD clean'}
        </button>
      </div>
    </div>
  )
}
