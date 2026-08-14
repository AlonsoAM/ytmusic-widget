const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'dist', 'renderer', 'widget');
const port = 8890;

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' };

http
  .createServer((req, res) => {
    const filePath = path.join(root, req.url === '/' ? 'index.html' : req.url);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
      res.end(data);
    });
  })
  .listen(port, () => console.log('dev-server on ' + port));
