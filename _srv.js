// Local web server: node _srv.js, then http://localhost:8733 (English) or /tr/ (Turkish)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
// Other devices on the network can reach this server, so it hands out the site and nothing else.
const SITE = /^(index\.html|IGS-3D-[\w-]+\.html|tr\/index\.html|(src|vendor)\/[\w./-]+\.(js|css))$/;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

http.createServer((rq, rs) => {
  const url = decodeURI(rq.url.split('?')[0]).slice(1);
  if (url === 'tr') { rs.writeHead(302, { Location: '/tr/' }); rs.end(); return; }
  const file = path.posix.normalize(url === '' || url.endsWith('/') ? url + 'index.html' : url);
  const fail = () => { rs.writeHead(404); rs.end('404'); };
  if (!SITE.test(file)) return fail();
  fs.readFile(path.join(root, file), (e, data) => {
    if (e) return fail();
    rs.writeHead(200, { 'Content-Type': TYPE[path.extname(file)] + '; charset=utf-8', 'Cache-Control': 'no-cache' });
    rs.end(data);
  });
}).listen(8733, () => console.log('http://localhost:8733  (Turkish edition: /tr/)'));
