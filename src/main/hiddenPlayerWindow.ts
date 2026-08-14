import { BrowserWindow } from 'electron';

const YTMUSIC_URL = 'https://music.youtube.com/';

/**
 * Ventana real de YouTube Music: nunca se muestra en modo widget (mini).
 * Hace todo el trabajo real -- sesion, audio, Premium sin ads -- y sigue
 * corriendo (audio incluido) aunque este oculta; Electron no pausa el
 * renderer de una ventana con show:false. Se muestra tal cual (modo "full")
 * solo cuando el usuario quiere buscar musica o navegar su biblioteca.
 */
export function createHiddenPlayerWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      partition: 'persist:ytmusic',
    },
  });

  win.loadURL(YTMUSIC_URL);
  // el manejo de 'close' (volver al widget en vez de cerrar) se registra en
  // main.ts, que es quien tiene el estado de modo mini/full
  return win;
}
