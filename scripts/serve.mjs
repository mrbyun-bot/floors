import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', xml: 'application/xml', txt: 'text/plain' }
createServer(async (q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/floors/, ''); if (p.includes('..')) return r.writeHead(400).end(); if (p.endsWith('/') || !p) p += '/index.html'
  try { const b = await readFile('dist' + p); r.writeHead(200, { 'content-type': T[p.split('.').pop()] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end('없음') } }).listen(4174, () => console.log('http://localhost:4174/floors/'))
