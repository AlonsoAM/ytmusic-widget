import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

export type Bounds = { x: number; y: number; width: number; height: number };
export type Mode = 'mini' | 'full';

export interface WidgetState {
  mode: Mode;
  pinned: boolean;
  mini: Bounds;
  full: Bounds;
  opacity: number; // 0.3 - 1.0
  blur: boolean; // acrylic (Windows 11) detras del widget
}

const defaultState: WidgetState = {
  mode: 'mini',
  pinned: true,
  // Ventana widget: UI propia, sin dependencia de los breakpoints de YouTube
  // Music -- puede ser chica de verdad.
  mini: { x: -1, y: -1, width: 420, height: 120 },
  // Ventana full: la ventana REAL de YouTube Music (oculta en modo mini),
  // se muestra a este tamano cuando el usuario quiere buscar/navegar.
  full: { x: -1, y: -1, width: 1100, height: 750 },
  opacity: 1,
  blur: false,
};

function statePath(): string {
  return path.join(app.getPath('userData'), 'widget-state.json');
}

export function loadState(): WidgetState {
  try {
    const raw = fs.readFileSync(statePath(), 'utf-8');
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return { ...defaultState };
  }
}

export function saveState(state: WidgetState): void {
  try {
    fs.writeFileSync(statePath(), JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    /* si falla el guardado, la app sigue funcionando con el estado en memoria */
  }
}
