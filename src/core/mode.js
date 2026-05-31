// 模式切换走 dispatch，不经过 shell command；抽成纯函数方便单测
export function applyModeEvent(event, previousState) {
  if (event.type === 'SET_MODE' && (event.mode === 'desktop' || event.mode === 'overlay')) {
    return {
      ...previousState,
      mode: event.mode,
    };
  }

  return null;
}

export function resolveMode(previousState) {
  return previousState.mode || 'desktop';
}
