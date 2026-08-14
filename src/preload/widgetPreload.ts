import { contextBridge, ipcRenderer } from 'electron';
import { PlayerState } from '../main/playerBridge';

contextBridge.exposeInMainWorld('ytWidget', {
  playPause: () => ipcRenderer.send('widget:play-pause'),
  next: () => ipcRenderer.send('widget:next'),
  previous: () => ipcRenderer.send('widget:previous'),
  shuffle: () => ipcRenderer.send('widget:shuffle'),
  repeat: () => ipcRenderer.send('widget:repeat'),
  muteToggle: () => ipcRenderer.send('widget:mute-toggle'),
  setVolume: (value: number) => ipcRenderer.send('widget:set-volume', value),
  setOpacity: (value: number) => ipcRenderer.send('widget:set-opacity', value),
  toggleBlur: () => ipcRenderer.send('widget:toggle-blur'),
  toggleMode: () => ipcRenderer.send('widget:toggle-mode'),
  togglePin: () => ipcRenderer.send('widget:toggle-pin'),
  hide: () => ipcRenderer.send('widget:hide'),
  onUpdate: (callback: (state: PlayerState | null) => void) => {
    ipcRenderer.on('widget:state', (_event, state: PlayerState | null) => callback(state));
  },
  onSettings: (callback: (settings: { opacity: number; blur: boolean }) => void) => {
    ipcRenderer.on('widget:settings', (_event, settings: { opacity: number; blur: boolean }) => callback(settings));
  },
});
