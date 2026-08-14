import { WebContents } from 'electron';

export interface PlayerState {
  title: string;
  artist: string;
  thumbnail: string;
  paused: boolean;
  currentTime: number;
  duration: number;
  hasTrack: boolean;
  volume: number; // 0-100
  muted: boolean;
  shuffleOn: boolean;
  repeatOn: boolean;
}

const REAL_BAR = 'ytmusic-app-layout#layout > ytmusic-player-bar';

const EXTRACT_STATE_SCRIPT = `
  (function () {
    var video = document.querySelector('video');
    var ms = navigator.mediaSession;
    var meta = ms && ms.metadata;
    var artwork = '';
    if (meta && meta.artwork && meta.artwork.length) {
      artwork = meta.artwork[meta.artwork.length - 1].src;
    }
    var bar = document.querySelector(${JSON.stringify(REAL_BAR)});
    function labelOf(el) {
      return el ? (el.getAttribute('title') || el.getAttribute('aria-label') || '').toLowerCase() : '';
    }
    var shuffleBtn = bar && bar.querySelector('.shuffle');
    var repeatBtn = bar && bar.querySelector('.repeat');
    return {
      title: meta ? meta.title || '' : '',
      artist: meta ? meta.artist || '' : '',
      thumbnail: artwork,
      paused: video ? video.paused : true,
      currentTime: video ? video.currentTime || 0 : 0,
      duration: video ? video.duration || 0 : 0,
      hasTrack: !!(meta && meta.title),
      volume: video ? Math.round((video.volume || 0) * 100) : 100,
      muted: video ? !!video.muted : false,
      shuffleOn: labelOf(shuffleBtn).indexOf('desactivar') !== -1,
      repeatOn: labelOf(repeatBtn).indexOf('desactivar') !== -1,
    };
  })();
`;

export async function readPlayerState(webContents: WebContents): Promise<PlayerState | null> {
  try {
    return await webContents.executeJavaScript(EXTRACT_STATE_SCRIPT);
  } catch {
    return null;
  }
}

export function startPolling(
  webContents: WebContents,
  onUpdate: (state: PlayerState | null) => void,
  intervalMs = 800
): () => void {
  const timer = setInterval(async () => {
    onUpdate(await readPlayerState(webContents));
  }, intervalMs);
  return () => clearInterval(timer);
}
