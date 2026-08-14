import { app, ipcMain, Tray } from 'electron';
import { loadState, saveState, WidgetState } from './store';
import { applyMode, persistCurrentBounds, toggleMode, togglePin, Windows } from './windowModes';
import { createHiddenPlayerWindow } from './hiddenPlayerWindow';
import { createWidgetWindow, applyAppearance } from './widgetWindow';
import { startPolling } from './playerBridge';
import {
  playPauseScript,
  nextScript,
  previousScript,
  shuffleScript,
  repeatScript,
  muteToggleScript,
  setVolumeScript,
  runOnPlayer,
} from './playerControl';
import { createTray, TrayActions } from './tray';
import { registerShortcuts, unregisterShortcuts } from './shortcuts';

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let windows: Windows | null = null;
let tray: Tray | null = null;
let state: WidgetState;
let isQuitting = false;
let stopPolling: (() => void) | null = null;

function createWindows(): void {
  state = loadState();

  const hidden = createHiddenPlayerWindow();
  const widget = createWidgetWindow(state);
  windows = { widget, hidden };

  widget.webContents.on('did-finish-load', () => {
    applyMode(windows!, state, state.mode);
    widget.webContents.send('widget:settings', { opacity: state.opacity, blur: state.blur });
  });

  stopPolling = startPolling(hidden.webContents, (playerState) => {
    if (widget.isDestroyed()) return;
    widget.webContents.send('widget:state', playerState);
  });

  widget.on('close', (event) => {
    if (isQuitting) return;
    event.preventDefault();
    widget.hide();
  });
  widget.on('resize', () => windows && persistCurrentBounds(windows, state));
  widget.on('move', () => windows && persistCurrentBounds(windows, state));

  // cerrar la ventana real de YouTube Music (modo full) regresa al widget en
  // vez de dejar todo oculto sin forma de volver
  hidden.on('close', (event) => {
    if (isQuitting) return;
    event.preventDefault();
    if (state.mode === 'full') toggleMode(windows!, state);
    else hidden.hide();
  });

  hidden.on('resize', () => windows && state.mode === 'full' && persistCurrentBounds(windows, state));
  hidden.on('move', () => windows && state.mode === 'full' && persistCurrentBounds(windows, state));
}

function buildActions(): TrayActions {
  return {
    playPause: () => windows && runOnPlayer(windows.hidden.webContents, playPauseScript()),
    next: () => windows && runOnPlayer(windows.hidden.webContents, nextScript()),
    previous: () => windows && runOnPlayer(windows.hidden.webContents, previousScript()),
    shuffle: () => windows && runOnPlayer(windows.hidden.webContents, shuffleScript()),
    repeat: () => windows && runOnPlayer(windows.hidden.webContents, repeatScript()),
    muteToggle: () => windows && runOnPlayer(windows.hidden.webContents, muteToggleScript()),
    setVolume: (value: number) => windows && runOnPlayer(windows.hidden.webContents, setVolumeScript(value)),
    setOpacity: (value: number) => {
      if (!windows) return;
      state.opacity = value;
      applyAppearance(windows.widget, state.opacity, state.blur);
      saveState(state);
    },
    toggleBlur: () => {
      if (!windows) return;
      state.blur = !state.blur;
      applyAppearance(windows.widget, state.opacity, state.blur);
      windows.widget.webContents.send('widget:settings', { opacity: state.opacity, blur: state.blur });
      saveState(state);
    },
    toggleMode: () => windows && toggleMode(windows, state),
    togglePin: () => windows && togglePin(windows, state),
    showWindow: () => {
      if (!windows) return;
      const win = state.mode === 'mini' ? windows.widget : windows.hidden;
      win.show();
      win.focus();
    },
  };
}

app.whenReady().then(() => {
  createWindows();
  const actions = buildActions();
  tray = createTray(actions);
  registerShortcuts(actions);

  ipcMain.on('widget:play-pause', actions.playPause);
  ipcMain.on('widget:next', actions.next);
  ipcMain.on('widget:previous', actions.previous);
  ipcMain.on('widget:shuffle', actions.shuffle);
  ipcMain.on('widget:repeat', actions.repeat);
  ipcMain.on('widget:mute-toggle', actions.muteToggle);
  ipcMain.on('widget:set-volume', (_event, value: number) => actions.setVolume(value));
  ipcMain.on('widget:set-opacity', (_event, value: number) => actions.setOpacity(value));
  ipcMain.on('widget:toggle-blur', actions.toggleBlur);
  ipcMain.on('widget:toggle-mode', actions.toggleMode);
  ipcMain.on('widget:toggle-pin', actions.togglePin);
  ipcMain.on('widget:hide', () => windows && windows.widget.hide());
});

app.on('second-instance', () => {
  if (!windows) return;
  const win = state.mode === 'mini' ? windows.widget : windows.hidden;
  win.show();
  win.focus();
});

app.on('before-quit', () => {
  isQuitting = true;
  unregisterShortcuts();
  if (stopPolling) stopPolling();
});

app.on('window-all-closed', () => {
  // el widget vive en la bandeja; no se cierra la app al cerrar una ventana
});
