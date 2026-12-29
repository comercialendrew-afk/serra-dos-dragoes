// Entrada na Cloudflare (ainda não publicado). Espera: DB (banco D1), ORIGEM (endereço do jogo), MODO ('real' ou 'teste'), PEDACO (passos da batalha conferidos por pedido; vazio = todos de uma vez), ENTRADA (código de convite, segredo), LIMITE (limitador de pedidos) e LIMITE_CONTA (limitador de criar conta e de tentar código).
import servidor from './api.js';
const { criaApi, RITMO } = servidor;
export default {
  async fetch(req, env) {
    const cab = { 'Access-Control-Allow-Origin': env.ORIGEM, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab }); const u = new URL(req.url), manda = (st, o) => new Response(JSON.stringify(o), { status: st, headers: cab }); if (req.method !== 'POST' || !u.pathname.startsWith('/api/')) return manda(404, { erro: 'Não existe' }); if (+req.headers.get('Content-Length') > 120000) return manda(413, { erro: 'Pedido grande demais' });
    if (!env.LIMITE || !env.LIMITE_CONTA || !env.ENTRADA && env.ABERTO !== 'sim') return manda(503, { erro: 'Servidor em preparação' }); // sem limitador e sem convite, não abre
    RITMO.modo = env.MODO === 'teste' ? 'teste' : 'real'; const responde = criaApi({ db: env.DB, pedaco: +env.PEDACO || 1e9, entrada: env.ABERTO === 'sim' ? '' : env.ENTRADA, google: env.GOOGLE_ID || '', limite: async k => (await (k.startsWith('uso:') ? env.LIMITE : env.LIMITE_CONTA).limit({ key: k })).success });
    return manda(...await responde({ rota: u.pathname.slice(5), token: (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), corpo: await req.text(), ip: req.headers.get('CF-Connecting-IP') || '', onde: { pais: req.cf?.country, uf: req.cf?.regionCode } }));
  },
  async scheduled(ev, env) { const t = Date.now(), d = 864e5; await env.DB.batch([env.DB.prepare('DELETE FROM ataques WHERE t < ?').bind(t - RITMO.online.guarda * d), env.DB.prepare('DELETE FROM pontos WHERE t < ?').bind(t - 60 * d), env.DB.prepare('DELETE FROM medida WHERE dia < ?').bind(Math.floor(t / d) - 400), env.DB.prepare('DELETE FROM denuncias WHERE t < ?').bind(t - 180 * d)]); }, // limpeza diária
};
