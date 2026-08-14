import { app, Menu, Tray } from 'electron';
import * as path from 'path';

export interface TrayActions {
  playPause: () => void;
  next: () => void;
  previous: () => void;
  shuffle: () => void;
  repeat: () => void;
  muteToggle: () => void;
  setVolume: (value: number) => void;
  setOpacity: (value: number) => void;
  toggleBlur: () => void;
  toggleMode: () => void;
  togglePin: () => void;
  showWindow: () => void;
}

export function createTray(actions: TrayActions): Tray {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'tray-icon.png');
  const tray = new Tray(iconPath);
  tray.setToolTip('YTMusic Widget');

  const menu = Menu.buildFromTemplate([
    { label: 'Mostrar', click: actions.showWindow },
    { type: 'separator' },
    { label: 'Reproducir / Pausar', click: actions.playPause },
    { label: 'Siguiente', click: actions.next },
    { label: 'Anterior', click: actions.previous },
    { label: 'Aleatorio', click: actions.shuffle },
    { label: 'Repetir', click: actions.repeat },
    { label: 'Silenciar / activar sonido', click: actions.muteToggle },
    { type: 'separator' },
    { label: 'Alternar mini / completo', click: actions.toggleMode },
    { label: 'Blur (acrylic)', type: 'checkbox', checked: false, click: actions.toggleBlur },
    { label: 'Fijar siempre encima', type: 'checkbox', checked: true, click: actions.togglePin },
    { type: 'separator' },
    { label: 'Salir', click: () => app.quit() },
  ]);

  tray.setContextMenu(menu);
  tray.on('click', actions.showWindow);
  return tray;
}
