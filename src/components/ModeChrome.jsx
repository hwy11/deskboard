import { React } from 'uebersicht';

const controlStyle = {
  position: 'absolute',
  top: '14px',
  right: '16px',
  zIndex: 30,
  margin: 0,
  padding: '6px 10px',
  fontSize: '15px',
  lineHeight: 1,
  cursor: 'pointer',
  pointerEvents: 'auto',
  border: '1px solid rgba(155, 139, 110, 0.25)',
  borderRadius: '10px',
  background: 'rgba(255, 253, 250, 0.75)',
  backdropFilter: 'blur(12px)',
  color: '#5C5348',
  fontFamily: 'inherit',
  boxShadow: '0 2px 8px rgba(80, 60, 40, 0.08)',
};

export function ModeChrome({ mode, dispatch }) {
  if (!dispatch) {
    return null;
  }

  if (mode === 'overlay') {
    return (
      <button
        type="button"
        aria-label="关闭完整视图"
        title="关闭（Esc）"
        style={controlStyle}
        onClick={() => dispatch({ type: 'SET_MODE', mode: 'desktop' })}
      >
        ✕
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label="展开完整视图"
      title="展开完整版"
      style={controlStyle}
      onClick={() => dispatch({ type: 'SET_MODE', mode: 'overlay' })}
    >
      ⤢
    </button>
  );
}
