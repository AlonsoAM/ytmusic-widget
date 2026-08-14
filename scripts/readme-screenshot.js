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
    const thumbPath = path.join(__dirname, '..', 'assets', 'icon.png').replace(/\\/g, '/');
    await win.webContents.executeJavaScript(`
      document.getElementById('title').textContent = 'Bohemian Rhapsody';
      document.getElementById('artist').textContent = 'Queen';
      document.getElementById('thumbnail').src = 'file:///${thumbPath}';
      document.getElementById('progress-fill').style.width = '37%';
      document.getElementById('btn-play').classList.add('playing');
      document.getElementById('btn-repeat').classList.add('active');
      true;
    `);
    await new Promise((r) => setTimeout(r, 1200));
    const img = await win.webContents.capturePage();
    const fs = require('fs');
    const fd = fs.openSync(process.env.TEMP + '\\readme-screenshot.png', 'w');
    fs.writeSync(fd, img.toPNG());
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    console.log('saved');
    setTimeout(() => app.quit(), 200);
  });
});
