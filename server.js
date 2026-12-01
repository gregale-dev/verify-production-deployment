'use strict';
const http = require('node:http');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const marker = readFileSync(join(__dirname, 'release.txt'), 'utf8').trim();
const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' || req.url !== '/version') {
    res.writeHead(404).end(JSON.stringify({ error: 'not_found' }));
    return;
  }
  res.writeHead(200).end(JSON.stringify({ release: marker }));
});
server.listen(Number(process.env.PORT || 8080), '0.0.0.0');
