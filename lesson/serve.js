// Serve the single-file deck over loopback so embedded video can use HTTP.
const http = require('node:http');
const { createReadStream } = require('node:fs');
const { join } = require('node:path');
const { execFile } = require('node:child_process');

const port = 8418;
const url = `http://127.0.0.1:${port}/`;
const file = join(__dirname, 'index.html');

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const pathname = req.url.split('?')[0];
  if (pathname !== '/' && pathname !== '/index.html') {
    res.writeHead(404).end();
    return;
  }
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
  if (req.method === 'HEAD') {
    res.writeHead(200, headers).end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('open', () => {
    res.writeHead(200, headers);
    stream.pipe(res);
  });
  stream.on('error', () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  res.on('close', () => stream.destroy());
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Stop the other server or open its lesson tab.` : error);
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  console.log(`교안 열기 ${url}\n수업이 끝날 때까지 이 창을 닫지 마세요.`);
  if (process.platform === 'win32' && !process.argv.includes('--no-open')) {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], error => {
      if (error) console.error(`브라우저에서 직접 여세요. ${url}`);
    });
  }
});
