const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'src', 'renderer');
const dest = path.join(__dirname, '..', 'dist', 'renderer');

fs.cpSync(src, dest, { recursive: true });
console.log('Copiado src/renderer -> dist/renderer');
