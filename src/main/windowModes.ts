import { BrowserWindow, screen } from 'electron';
import { Bounds, Mode, WidgetState, saveState } from './store';

function resolveBounds(bounds: Bounds): Bounds {
  if (bounds.x >= 0 && bounds.y >= 0) return bounds;
  const { workArea } = screen.getPrimaryDisplay();
  const margin = 16;
  return {
    width: bounds.width,
    height: bounds.height,
    x: workArea.x + workArea.width - bounds.width - margin,
    y: workArea.y + workArea.height - bounds.height - margin,
  };
}

function captureBounds(win: BrowserWindow): Bounds {
  const b = win.getBounds();
  return { x: b.x, y: b.y, width: b.width, height: b.height };
}

export interface Windows {
  widget: BrowserWindow;
  hidden: BrowserWindow;
}

/**
 * mini: widget propio visible, ventana real de YouTube Music oculta (pero
 * sigue reproduciendo audio en segundo plano).
 * full: ventana real de YouTube Music visible (para buscar/navegar), widget
 * oculto.
 */
export function applyMode(windows: Windows, state: WidgetState, mode: Mode): void {
  if (state.mode === 'mini') state.mini = captureBounds(windows.widget);
  else if (windows.hidden.isVisible()) state.full = captureBounds(windows.hidden);

  state.mode = mode;

  if (mode === 'mini') {
    windows.widget.setBounds(resolveBounds(state.mini));
    windows.widget.setAlwaysOnTop(state.pinned, 'floating');
    windows.widget.show();
    windows.hidden.hide();
  } else {
    windows.hidden.setBounds(resolveBounds(state.full));
    windows.hidden.show();
    windows.hidden.focus();
    windows.widget.hide();
  }

  saveState(state);
}

export function toggleMode(windows: Windows, state: WidgetState): void {
  applyMode(windows, state, state.mode === 'mini' ? 'full' : 'mini');
}

export function togglePin(windows: Windows, state: WidgetState): void {
  state.pinned = !state.pinned;
  if (state.mode === 'mini') windows.widget.setAlwaysOnTop(state.pinned, 'floating');
  saveState(state);
}

export function persistCurrentBounds(windows: Windows, state: WidgetState): void {
  if (state.mode === 'mini') state.mini = captureBounds(windows.widget);
  else if (windows.hidden.isVisible()) state.full = captureBounds(windows.hidden);
  saveState(state);
}
