// Jogo e servidor on-line no próprio computador: node servidor/local.js, depois http://localhost:8123. Só este computador consegue abrir.
// Os dados de teste ficam em servidor/dados/ (fora do GitHub). Outra porta: node servidor/local.js 8130. Ritmo de verdade: node servidor/local.js 8123 real
const http = require('http'), fs = require('fs'), path = require('path'), { criaApi, RITMO } = require('./api.js'), RAIZ = path.resolve(__dirname, '..'), porta = +process.argv[2] || 8123; RITMO.modo = process.argv[3] === 'real' ? 'real' : 'teste';
const TIPO = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', txt: 'text/plain', mp3: 'audio/mpeg', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', woff2: 'font/woff2' };
fs.mkdirSync(path.join(__dirname, 'dados'), { recursive: true }); const responde = criaApi({ pedaco: 90, entrada: process.env.ENTRADA || '', google: process.env.GOOGLE_ID || '', db: require('./banco-local.js')(path.join(__dirname, 'dados', `${RITMO.modo}.db`)) });
http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '')) { r.writeHead(403); return r.end(); }
  if (u.startsWith('/api/')) {
    if (q.method !== 'POST') { r.writeHead(405); return r.end(); } const L = []; let n = 0; q.on('data', b => { n += b.length; if (n < 2e5) L.push(b); });
    q.on('end', async () => { const [st, o] = await responde({ rota: u.slice(5), token: (q.headers.authorization || '').replace(/^Bearer /, ''), corpo: Buffer.concat(L).toString('utf8') }); r.writeHead(st, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(JSON.stringify(o)); }); return;
  }
  if (u.endsWith('/')) u += 'index.html'; let a = path.resolve(RAIZ, '.' + u); if (!a.startsWith(RAIZ + path.sep) || a.startsWith(path.join(__dirname, 'dados'))) { r.writeHead(403); return r.end(); }
  if (!path.extname(a) && fs.existsSync(a + '.html')) a += '.html'; // o navegador pode lembrar o endereço curto usado pelo jogar.bat
  fs.readFile(a, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': (TIPO[a.split('.').pop()] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-cache', 'Referrer-Policy': 'no-referrer-when-downgrade' }); r.end(b); });
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? `Já existe um programa usando a porta ${porta}. Feche a outra janela do jogo e tente de novo.` : e.message); process.exit(1); }).listen(porta, 'localhost', () => console.log(`Jogo e servidor de teste em http://localhost:${porta} (ritmo ${RITMO.modo})`));
