import { globalShortcut } from 'electron';
import { TrayActions } from './tray';

export function registerShortcuts(actions: TrayActions): void {
  globalShortcut.register('MediaPlayPause', actions.playPause);
  globalShortcut.register('MediaNextTrack', actions.next);
  globalShortcut.register('MediaPreviousTrack', actions.previous);
  globalShortcut.register('CommandOrControl+Alt+M', actions.toggleMode);
  globalShortcut.register('CommandOrControl+Alt+Y', actions.showWindow);
}

export function unregisterShortcuts(): void {
  globalShortcut.unregisterAll();
}
