// Entrada na Cloudflare (ainda não publicado). Espera: DB (banco D1), ORIGEM (endereço do jogo), MODO ('real' ou 'teste'), ENTRADA (código de convite, segredo) e LIMITE (limitador de pedidos).
import servidor from './api.js';
const { criaApi, RITMO } = servidor;
export default {
  async fetch(req, env) {
    const cab = { 'Access-Control-Allow-Origin': env.ORIGEM, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab }); const u = new URL(req.url), manda = (st, o) => new Response(JSON.stringify(o), { status: st, headers: cab }); if (req.method !== 'POST' || !u.pathname.startsWith('/api/')) return manda(404, { erro: 'Não existe' }); if (+req.headers.get('Content-Length') > 120000) return manda(413, { erro: 'Pedido grande demais' });
    if (!env.LIMITE || !env.ENTRADA) return manda(503, { erro: 'Servidor em preparação' }); // sem limitador e sem convite, não abre
    RITMO.modo = env.MODO === 'teste' ? 'teste' : 'real'; const responde = criaApi({ db: env.DB, entrada: env.ENTRADA, limite: async k => (await env.LIMITE.limit({ key: k })).success });
    return manda(...await responde({ rota: u.pathname.slice(5), token: (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), corpo: await req.text(), ip: req.headers.get('CF-Connecting-IP') || '' }));
  },
};
