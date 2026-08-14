import { WebContents } from 'electron';

/**
 * music.youtube.com monta DOS <ytmusic-player-bar>: la real (hija directa de
 * #layout) y una copia oculta (display:none) dentro de <ytmusic-player-page>.
 * Escopar siempre a "#layout > ytmusic-player-bar" evita clickear la oculta,
 * que aparece primero en el DOM y "ganaria" un querySelector sin escopar.
 * Selectores confirmados contra el DOM real de YouTube Music (ago-2026);
 * si Google los cambia, cae a busqueda por aria-label/title (ES/EN).
 */
const REAL_BAR = 'ytmusic-app-layout#layout > ytmusic-player-bar';

function clickByFallback(candidates: string[], labelSubstrings: string[]): string {
  const candidatesJson = JSON.stringify(candidates);
  const labelsJson = JSON.stringify(labelSubstrings);
  return `
    (function () {
      var bar = document.querySelector(${JSON.stringify(REAL_BAR)});
      if (!bar) return false;
      var selectors = ${candidatesJson};
      var labels = ${labelsJson};
      var el = null;
      for (var i = 0; i < selectors.length; i++) {
        el = bar.querySelector(selectors[i]);
        if (el) break;
      }
      if (!el) {
        var buttons = bar.querySelectorAll('button, yt-icon-button, tp-yt-paper-icon-button');
        for (var j = 0; j < buttons.length; j++) {
          var label = (buttons[j].getAttribute('aria-label') || buttons[j].getAttribute('title') || '').toLowerCase();
          for (var k = 0; k < labels.length; k++) {
            if (label.indexOf(labels[k].toLowerCase()) !== -1) { el = buttons[j]; break; }
          }
          if (el) break;
        }
      }
      if (el) { el.click(); return true; }
      return false;
    })();
  `;
}

export function playPauseScript(): string {
  return clickByFallback(
    ['#play-pause-button', '.play-pause-button'],
    ['play', 'pause', 'reproducir', 'pausar']
  );
}

export function nextScript(): string {
  return clickByFallback(['.next-button'], ['next', 'siguiente']);
}

export function previousScript(): string {
  return clickByFallback(['.previous-button'], ['previous', 'anterior']);
}

export function shuffleScript(): string {
  return clickByFallback(['.shuffle'], ['aleatorio', 'shuffle']);
}

export function repeatScript(): string {
  return clickByFallback(['.repeat'], ['repet', 'repeat']);
}

export function muteToggleScript(): string {
  return clickByFallback(['.volume'], ['silenciar', 'activar sonido', 'mute', 'unmute']);
}

export function setVolumeScript(volume0to100: number): string {
  const v = Math.max(0, Math.min(100, Math.round(volume0to100))) / 100;
  return `
    (function () {
      var video = document.querySelector('video');
      if (!video) return false;
      video.volume = ${v};
      if (${v} > 0 && video.muted) video.muted = false;
      return true;
    })();
  `;
}

export function runOnPlayer(webContents: WebContents, script: string): void {
  webContents.executeJavaScript(script).catch(() => {
    /* la pagina puede no estar lista todavia; se ignora, el usuario puede reintentar */
  });
}
