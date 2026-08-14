# YTMusic Widget

Un mini-reproductor de escritorio para YouTube Music. Vive en una esquina de tu pantalla, siempre visible, sin abrir nunca la ventana completa.

![YTMusic Widget](docs/screenshot.png)

## Por qué

YouTube Music no tiene un widget de escritorio ni un mini-reproductor nativo en Windows. Este proyecto no reinventa YouTube Music — abre la web real (`music.youtube.com`) en segundo plano con tu sesión y tu cuenta Premium (audio sin ads, background play), y le pone encima una interfaz propia: chica, oscura, con acento rojo, pensada para quedarse siempre a la vista sin taparte lo que hay detrás.

## Funciones

- **Mini-reproductor propio** — carátula, título, artista, barra de progreso, sin depender del diseño (ni de los límites de ancho) de YouTube Music.
- **Controles completos** — reproducir/pausar, siguiente, anterior, aleatorio, repetir, volumen (con slider).
- **Modo completo** — un clic expande a la ventana real de YouTube Music para buscar o navegar tu biblioteca; al cerrarla, vuelve solo al widget.
- **Siempre encima**, fijable/desfijable.
- **Opacidad configurable** (30%–100%) y **blur tipo acrylic** (Windows 11) para que el widget no tape del todo lo que hay detrás.
- **Atajos globales de teclado** y controles desde la bandeja del sistema — funcionan aunque el widget no tenga el foco.
- Se abre solo al iniciar sesión en Windows (opcional).

## Instalación

1. Descarga el instalador desde [Releases](../../releases/latest) (`YTMusic Widget Setup x.x.x.exe`).
2. Ejecútalo e inicia sesión con tu cuenta de Google/YouTube Music la primera vez que abras el widget (clic en "Expandir" para ver la ventana completa).
3. Listo — el widget queda en la esquina inferior derecha de tu pantalla, siempre visible.

Requiere Windows 10/11. El blur (acrylic) solo funciona en Windows 11.

## Controles

| Acción | Cómo |
|---|---|
| Reproducir / pausar | Clic en el botón central, o `Media Play/Pause` |
| Siguiente / anterior | Botones del widget, o teclas multimedia |
| Aleatorio / repetir | Íconos a los costados de los controles |
| Volumen | Ícono de parlante (esquina) → slider |
| Expandir a YouTube Music completo | Ícono de expandir, o `Ctrl+Alt+M` |
| Volver al widget | Cerrar la ventana completa (❌), o `Ctrl+Alt+M` de nuevo |
| Fijar / no fijar siempre encima | Ícono de pin |
| Opacidad / blur | Ícono de engranaje (esquina) → panel de ajustes |
| Mostrar/ocultar widget | `Ctrl+Alt+Y`, o clic en el ícono de la bandeja |
| Ocultar a la bandeja | Ícono ❌ del widget |

## Cómo funciona

Dos ventanas de Electron:

1. **Ventana oculta** con la página real de `music.youtube.com` — hace todo el trabajo real (sesión, audio, Premium). Sigue reproduciendo aunque esté oculta.
2. **Ventana widget** — HTML/CSS/JS propio (`src/renderer/widget`), sin ninguna dependencia del diseño de YouTube Music.

El proceso principal lee el estado de reproducción (título, artista, carátula, progreso) desde la ventana oculta usando la [Media Session API](https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API) — un estándar web, no un hack sobre el DOM interno de YouTube Music — y lo empuja al widget por IPC. Los controles (play/pause/siguiente/etc.) disparan clics reales sobre los botones de la página oculta.

## Desarrollo

```bash
npm install
npm run build   # compila TypeScript + copia src/renderer -> dist/renderer
npm run dev     # levanta la app
npm run dist    # genera el instalador NSIS (electron-builder)
```

Stack: Electron + TypeScript, sin frameworks de UI (HTML/CSS/JS vanilla para el widget).

## Licencia

MIT
