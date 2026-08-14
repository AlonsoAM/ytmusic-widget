const { app, BrowserWindow } = require('electron');
const path = require('path');

app.disableHardwareAcceleration();

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 420,
    height: 120,
    frame: false,
    show: true,
    webPreferences: { contextIsolation: true },
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'renderer', 'widget', 'index.html'));

  win.webContents.on('did-finish-load', async () => {
    await win.webContents.executeJavaScript(`
      document.getElementById('title').textContent = 'This Love';
      document.getElementById('artist').textContent = 'Maroon 5';
      document.getElementById('thumbnail').src = 'https://lh3.googleusercontent.com/does-not-exist.jpg';
      document.getElementById('progress-fill').style.width = '48%';
      document.getElementById('btn-shuffle').classList.add('active');
      document.getElementById('btn-repeat').classList.add('active');
      document.getElementById('volume-slider').value = 70;
      document.getElementById('volume-popup').style.display = 'block';
      true;
    `);
    const ids = [
      'drag-region', 'main-row', 'thumbnail', 'info', 'controls', 'corner-controls',
      'btn-prev', 'btn-play', 'btn-next', 'title', 'artist',
      'btn-shuffle', 'btn-repeat', 'btn-volume', 'volume-wrap', 'volume-popup',
      'btn-settings', 'settings-popup', 'progress-track',
    ];
    const script = `
      (function () {
        var out = { innerWidth: window.innerWidth, innerHeight: window.innerHeight };
        var ids = ${JSON.stringify(ids)};
        ids.forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) { out[id] = 'MISSING'; return; }
          var r = el.getBoundingClientRect();
          var cs = getComputedStyle(el);
          out[id] = {
            x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
            display: cs.display, flexGrow: cs.flexGrow, flexShrink: cs.flexShrink, flexBasis: cs.flexBasis,
          };
        });
        return JSON.stringify(out, null, 1);
      })();
    `;
    const result = await win.webContents.executeJavaScript(script);
    console.log(result);
    const img = await win.webContents.capturePage();
    const fs = require('fs');
    const fd = fs.openSync(process.env.TEMP + '\\debug-widget.png', 'w');
    fs.writeSync(fd, img.toPNG());
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    console.log('screenshot saved');
    setTimeout(() => app.quit(), 300);
  });
});
