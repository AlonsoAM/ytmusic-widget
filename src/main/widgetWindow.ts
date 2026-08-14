import { BrowserWindow, screen } from 'electron';
import * as path from 'path';
import { Bounds, WidgetState } from './store';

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

/**
 * Opacidad (setOpacity) y blur (backgroundMaterial "acrylic", Windows 11) son
 * dos efectos independientes. El acrylic real necesita backgroundColor
 * transparente (#00000000) para que el material de Windows se vea DETRAS de
 * nuestro contenido -- por eso el CSS del widget (style.css) tambien baja su
 * propio fondo a semi-transparente cuando blur esta activo (clase body.blur).
 */
export function applyAppearance(win: BrowserWindow, opacity: number, blur: boolean): void {
  win.setOpacity(Math.max(0.3, Math.min(1, opacity)));
  if (process.platform === 'win32') {
    try {
      win.setBackgroundColor(blur ? '#00000000' : '#181818');
      win.setBackgroundMaterial(blur ? 'acrylic' : 'none');
    } catch {
      /* Windows < 11 o sin soporte DWM para acrylic -- se queda sin blur, no rompe */
    }
  }
}

/**
 * Ventana chica con UI propia (src/renderer/widget) -- no depende del layout
 * de music.youtube.com para nada visual. Solo pinta lo que le manda
 * playerBridge.ts y dispara clicks reales via IPC.
 */
export function createWidgetWindow(state: WidgetState): BrowserWindow {
  const resolved = resolveBounds(state.mini);
  const win = new BrowserWindow({
    ...resolved,
    frame: false,
    resizable: true,
    minWidth: 360,
    minHeight: 100,
    backgroundColor: '#181818',
    alwaysOnTop: state.pinned,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'widgetPreload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (state.pinned) win.setAlwaysOnTop(true, 'floating');
  applyAppearance(win, state.opacity, state.blur);
  win.loadFile(path.join(__dirname, '..', 'renderer', 'widget', 'index.html'));
  return win;
}
