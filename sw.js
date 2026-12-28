// Guarda o jogo no aparelho: abre mais rápido e funciona sem internet. A página vem sempre da internet primeiro, então a versão nova nunca fica presa.
// Arquivos com ?v=versão não mudam: vêm da cópia. Sons e modelos: usa a cópia e confere em segundo plano. Servidor on-line e versao.txt: nunca passam por aqui.
const COPIA = 'serra-1', FORA = /^https:\/\/(cdn\.jsdelivr\.net\/npm\/three@|fonts\.(googleapis|gstatic)\.com\/)/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('serra-') && k !== COPIA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const guarda = async (chave, r) => { if (r.ok && r.status === 200) try { await (await caches.open(COPIA)).put(chave, r); } catch (e) { /* aparelho sem espaço: segue sem guardar */ } };
const tem = chave => caches.open(COPIA).then(c => c.match(chave));
self.addEventListener('message', e => { // o jogo abriu na versão v: joga fora os arquivos das outras
  const v = e.data && e.data.versao; if (!/^[0-9a-f]{10}$/.test(v || '')) return;
  e.waitUntil(caches.open(COPIA).then(async c => { for (const q of await c.keys()) { const u = new URL(q.url), w = u.searchParams.get('v'); if (u.origin === location.origin && w && w !== v) await c.delete(q); } }));
});
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), raiz = new URL('./', location.href); if (q.method !== 'GET' || q.headers.has('range')) return;
  if (u.origin !== location.origin) { if (FORA.test(q.url)) e.respondWith(tem(q.url).then(r => r || fetch(q.url, { mode: 'cors', credentials: 'omit' }).then(n => { e.waitUntil(guarda(q.url, n.clone())); return n; }).catch(() => fetch(q)))); return; }
  if (!u.pathname.startsWith(raiz.pathname) || u.pathname.endsWith('/versao.txt') || u.pathname.endsWith('/sw.js')) return;
  if (q.mode === 'navigate') { const jogo = u.pathname === raiz.pathname || u.pathname.endsWith('/index.html'), k = jogo ? raiz.href : u.origin + u.pathname; e.respondWith(fetch(q).then(r => { e.waitUntil(guarda(k, r.clone())); return r; }).catch(() => tem(k).then(r => r || Response.error()))); return; }
  if (/^[0-9a-f]{10}$/.test(u.searchParams.get('v') || '')) { e.respondWith(tem(q.url).then(r => r || fetch(q).then(n => { e.waitUntil(guarda(q.url, n.clone())); return n; }))); return; }
  const novo = fetch(q).then(n => { e.waitUntil(guarda(q.url, n.clone())); return n; }); e.respondWith(tem(q.url).then(r => { if (r) { e.waitUntil(novo.catch(() => {})); return r; } return novo; }));
});
