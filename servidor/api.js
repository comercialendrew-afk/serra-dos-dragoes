// Servidor do modo on-line: conta, vila, visita, ataque conferido, escudo, revanche, ranking da semana, amigos e convite. As regras são as mesmas do jogo (vila-regras.js e vila-batalha.js).
// O aparelho só pede; quem decide ouro, tempo e resultado é este arquivo. Não sabe onde roda: local.js (computador) e worker.js (Cloudflare) entregam o banco e a hora.
const VB = require('../vila-batalha.js');
const { RITMO, VR } = globalThis, ON = RITMO.online;

class Erro extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const nega = (st, m) => { throw new Erro(st, m); }, obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, propria = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), num = x => typeof x === 'number' && Number.isFinite(x), int = x => Number.isInteger(x);

// ---------- segredos: só o resumo (SHA-256) vai para o banco ----------
const LETRAS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // sem I, L, O, U, 0 e 1, que confundem
function sorteia(n) { let o = ''; while (o.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 240 && o.length < n) o += LETRAS[b % 30]; return o; }
const resumo = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const novoCodigo = () => sorteia(16).replace(/(.{4})(?=.)/g, '$1-'), limpaCodigo = c => typeof c === 'string' && c.length < 60 ? c.toUpperCase().replace(/[^A-Z0-9]/g, '') : '';

const chaveDe = a => a.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]/g, ''), FEIO = /caralh|porra|buceta|viad|puta|cuza|foder|fodas|nazi|hitler|estupr|pedof|macac|admin|moderador|suporte/;
function apelidoBom(a) { if (typeof a !== 'string') nega(400, 'Escolha um apelido'); a = a.normalize('NFC').trim().replace(/ +/g, ' '); if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 _-]{3,16}$/.test(a) || chaveDe(a).length < 3) nega(400, 'Use de 3 a 16 letras ou números no apelido'); if (FEIO.test(chaveDe(a))) nega(400, 'Escolha outro apelido'); return a; }

// ---------- campanha: fica no aparelho, então aqui é só o que o jogador diz ter liberado ----------
function campLimpa(c) { c = obj(c); const L = (x, f) => Array.isArray(x) ? [...new Set(x.slice(0, 60).filter(f))] : []; return { fases: int(c.fases) ? Math.max(0, Math.min(100, c.fases)) : 0, rei: c.rei === true, sp: L(c.sp, s => propria(VB.D, s)), reg: L(c.reg, k => int(k) && k >= 0 && k < VR.CENA.length) }; }
const liberado = c => ({ fases: c.fases || 0, tem: s => ['fire', 'poison', 'ice'].includes(s) || (c.sp || []).includes(s), regiao: k => (c.reg || []).includes(k) });

// ---------- ações da vila: cada uma confere o que chegou e devolve true se valeu ----------
const acha = (v, id) => int(id) ? v.b.find(b => b.id === id) : null, lugar = (t, q) => num(q.x) && num(q.z) && Math.abs(q.x) < 40 && Math.abs(q.z) < 40 ? { x: VR.prende(t, q.x), z: VR.prende(t, q.z) } : null;
const ACAO = {
  constroi(v, q, t, C) { if (!propria(VR.B, q.t) || q.t === 'ninho' || (q.t === 'enfeite') !== propria(VR.DECO, q.k)) return false; const p = lugar(q.t, q); return !!p && !!VR.constroi(v, { t: q.t, ...p, ...(q.t === 'enfeite' ? { k: q.k } : {}) }, t, C); },
  melhora(v, q, t, C) { const b = acha(v, q.b); return !!b && VR.melhora(v, b, t, C); }, move(v, q) { const b = acha(v, q.b), p = b && b.t !== 'ninho' && lugar(b.t, q); return !!p && VR.move(v, b, p.x, p.z); },
  recolhe(v, q) { const b = acha(v, q.b); return !!b && VR.rende(b) > 0 && VR.recolhe(v, b) > 0; }, retira(v, q) { const b = acha(v, q.b); return !!b && VR.retira(v, b); },
  poe(v, q) { const b = acha(v, q.b); return !!b && v.dr.some(d => d.id === q.d) && VR.poe(v, b, q.d); }, choca(v, q, t, C) { return propria(VB.D, q.sp) && VR.choca(v, q.sp, t, C); },
  acelera(v, q, t) { if (!VR.acelera(v, q.o === 'ovo' ? v.ovo : q.o === 'treino' ? v.treino : acha(v, q.b), t)) return false; VR.avanca(v, t); return true; },
  treina(v, q, t) { const d = v.dr.find(d => d.id === q.d); return !!d && VR.treina(v, d, t); }, cena(v, q, t, C) { const i = VR.CENA.indexOf(q.k); if (i < 0 || i && !C.regiao(i)) return false; v.cena = q.k; return true; },
};

// ---------- ataque: repete as ordens e diz o resultado de verdade ----------
const ESPERA = 6000, MAXORD = 1500; // passos parado antes da primeira ordem (5 minutos) e número de ordens
function ordensLimpas(L) {
  if (!Array.isArray(L) || !L.length || L.length > MAXORD) return null; let t = 0; const o = [];
  for (const q of L) {
    if (!q || !int(q.t) || q.t < t || q.t > ESPERA + VB.TEMPO / VB.DT + 100) return null; t = q.t; const p = num(q.x) && num(q.z) && Math.abs(q.x) < 1e4 && Math.abs(q.z) < 1e4, a = int(q.a) && q.a >= 0 && q.a < 3;
    if (q.k === 'vai' && a && p && (q.b == null || int(q.b))) o.push({ t, k: 'vai', a: q.a, x: q.x, z: q.z, ...(q.b != null ? { b: q.b } : {}) }); else if (q.k === 'poder' && a) o.push({ t, k: 'poder', a: q.a }); else if (q.k === 'aliados' && p) o.push({ t, k: 'aliados', x: q.x, z: q.z }); else if (q.k === 'desiste') o.push({ t, k: 'desiste' }); else return null;
  } return o[0].t <= ESPERA ? o : null;
}
// Anda no máximo n passos a partir de s. Devolve o resultado, { s } se ainda falta, ou null se as ordens não fecham uma batalha
function confere(op, ordens, n = 1e9, s = VB.nova(op)) {
  const max = ordens[0].t + VB.TEMPO / VB.DT + 40, ate = Math.min(max, s.tick + n); let i = ordens.findIndex(o => o.t >= s.tick); if (i < 0) i = ordens.length;
  while (!s.fim && s.tick < ate) { while (i < ordens.length && ordens[i].t <= s.tick) { const { t, ...q } = ordens[i++]; q.k === 'desiste' ? VB.desiste(s) : VB.ordem(s, q); } VB.passo(s); s.ev.length = 0; }
  return s.fim ? { ...VB.placar(s), tiques: s.tick } : s.tick < max ? { s } : null;
}
const hojeBR = t => Math.floor((t - 3 * 36e5) / 864e5), copia = v => JSON.parse(JSON.stringify(v)); // o dia do prêmio vira à meia-noite de Brasília
const semana = t => Math.floor((hojeBR(t) + 3) / 7), fimSemana = t => ((semana(t) + 1) * 7 - 3) * 864e5 + 3 * 36e5, liga = p => ON.ligas.filter(l => p >= l[1]).at(-1)[0]; // a semana do ranking começa na segunda-feira
const pontosDe = (est, n, eu, robo) => est && n >= eu - 1 ? Math.max(1, est * (robo ? ON.pontos.robo : ON.pontos.gente) + (n - eu) * ON.pontos.nivel) : 0; // vila fraca demais não dá ponto

// ---------- pedidos ----------
function criaApi({ db, agora = () => Date.now(), entrada = '', limite = null, pedaco = 1e9 }) {
  const um = (q, ...a) => db.prepare(q).bind(...a).first(), todos = async (q, ...a) => (await db.prepare(q).bind(...a).all()).results, faz = (q, ...a) => db.prepare(q).bind(...a), mudou = r => r.meta.changes;
  // Lê a vila, muda e grava só se ninguém gravou no meio do caminho (marca). Assim dois aparelhos não apagam o trabalho um do outro
  async function muda(conta, f, trava = '', argT = [], junto = () => []) {
    for (let k = 0; k < 6; k++) {
      const l = await um('SELECT dados, marca FROM vilas WHERE conta = ?', conta); if (!l) nega(404, 'Vila não encontrada'); const v = JSON.parse(l.dados), r = f(v), marca = sorteia(16);
      const R = await db.batch([faz(`UPDATE vilas SET dados = ?, marca = ?, ninho = ?, visto = ? WHERE conta = ? AND marca = ?${trava}`, JSON.stringify(v), marca, VR.ninho(v).lv, agora(), conta, l.marca, ...argT), ...junto(marca, r)]); if (mudou(R[0])) return { v, r };
      if (trava && !(await um(`SELECT 1 AS ok WHERE 1 = 1${trava}`, ...argT))) nega(409, 'Este ataque já foi contado');
    } nega(409, 'Muitos pedidos juntos. Tente de novo');
  }
  const devolve = v => { const { vistos, ...o } = v; return o; }, publica = v => ({ v: 1, cena: v.cena, b: v.b.map(({ id, t, lv, x, z, k, d }) => ({ id, t, lv, x, z, ...(k ? { k } : {}), ...(d ? { d } : {}) })), dr: v.dr.filter(d => VR.guarda(v, d.id)) }); // o visitante não vê ouro, obras nem dragões livres
  async function sessao(conta) { const t = sorteia(32); await faz('INSERT INTO sessoes (token, conta, criada) VALUES (?, ?, ?)', await resumo(t), conta, agora()).run(); await faz('DELETE FROM sessoes WHERE conta = ? AND token NOT IN (SELECT token FROM sessoes WHERE conta = ? ORDER BY criada DESC, rowid DESC LIMIT 5)', conta, conta).run(); return t; } // até 5 aparelhos

  const conta1 = (nome, n = 1) => faz('INSERT INTO medida (dia, nome, n) VALUES (?, ?, ?) ON CONFLICT (dia, nome) DO UPDATE SET n = n + excluded.n', hojeBR(agora()), nome, n), amigo = (a, b) => um("SELECT 1 AS ok FROM amigos WHERE estado = 'sim' AND (de = ? AND para = ? OR de = ? AND para = ?)", a, b, b, a);
  // situação com cada pessoa: 'sim' (amigos), 'pedi' (esperando a resposta), 'quer' (a pessoa pediu). A recusa continua escondida de quem pediu
  const lacos = async conta => Object.fromEntries((await todos('SELECT de, para, estado FROM amigos WHERE de = ? OR para = ?', conta, conta)).map(a => a.de === conta ? [a.para, a.estado === 'sim' ? 'sim' : a.estado === 'fora' ? '' : 'pedi'] : [a.de, a.estado === 'sim' ? 'sim' : a.estado === 'pede' ? 'quer' : '']));
  // uma vez por dia: conta quem voltou (só a soma) e, se o convidado já cresceu, separa o prêmio do convite para os dois
  async function chegada(c, ninho) {
    const t = agora(), d = hojeBR(t), id = hojeBR(c.criada), r = await faz('UPDATE contas SET dia = ? WHERE id = ? AND dia <> ?', d, c.id, d).run(); if (mudou(r)) await db.batch([conta1('ativos'), ...([1, 7, 30].includes(d - id) ? [conta1('volta' + (d - id))] : [])]);
    if (c.padrinho && !c.convpago && ninho >= ON.convite.ninho) { const j = await um('SELECT COUNT(*) AS n FROM contas WHERE padrinho = ? AND convpago > ?', c.padrinho, t - 30 * 864e5), vivo = await um('SELECT 1 AS ok FROM contas WHERE id = ?', c.padrinho), p = (quem, k, m) => faz('INSERT OR IGNORE INTO premios (id, conta, horas, motivo, t) VALUES (?, ?, ?, ?, ?)', `conv:${c.id}:${k}`, quem, ON.convite.horas, m, t); await db.batch([faz('UPDATE contas SET convpago = ? WHERE id = ?', t, c.id), p(c.id, 'a', 'Você entrou por convite e cresceu'), ...(vivo && j.n < ON.convite.mes ? [p(c.padrinho, 'b', `${c.apelido} aceitou o seu convite e cresceu`)] : []), conta1('convite')]); }
  }
  async function abrePremios(conta) { const L = await todos('SELECT id, horas, motivo FROM premios WHERE conta = ? LIMIT 10', conta), o = []; for (const p of L) try { const { r } = await muda(conta, v => { VR.avanca(v, agora()); const g = Math.round(p.horas * RITMO.hora[VR.ninho(v).lv - 1] / 5) * 5; v.ouro += g; return g; }, ' AND EXISTS (SELECT 1 FROM premios WHERE id = ?)', [p.id], marca => [faz('DELETE FROM premios WHERE id = ? AND EXISTS (SELECT 1 FROM vilas WHERE conta = ? AND marca = ?)', p.id, conta, marca)]); o.push({ motivo: p.motivo, ouro: r }); } catch (e) { if (!(e instanceof Erro)) throw e; } return o; }

  const LIVRE = {
    async oi() { return { ok: true, modo: RITMO.modo, agora: agora(), entrada: !!entrada }; },
    async criar(q, ip) {
      if (limite && !(await limite('criar:' + ip))) nega(429, 'Muitas contas criadas agora. Espere um minuto'); if (entrada && limpaCodigo(q.entrada) !== limpaCodigo(entrada)) nega(403, 'Palavra de entrada errada');
      const a = apelidoBom(q.apelido), pa = typeof q.amigo === 'string' && chaveDe(q.amigo.slice(0, 40)), pd = pa ? await um('SELECT id FROM contas WHERE chave = ?', pa) : null, id = sorteia(12), cod = novoCodigo(), t = agora(), v = VR.nova(t);
      try { await db.batch([faz('INSERT INTO contas (id, apelido, chave, codigo, criada, padrinho) VALUES (?, ?, ?, ?, ?, ?)', id, a, chaveDe(a), await resumo(limpaCodigo(cod)), t, pd ? pd.id : null), faz('INSERT INTO vilas (conta, dados, marca, ninho, escudo, visto) VALUES (?, ?, ?, 1, ?, ?)', id, JSON.stringify(v), sorteia(16), t + ON.novato * VR.hora(), t), ...(pd ? [faz("INSERT INTO amigos (de, para, estado, t) VALUES (?, ?, 'pede', ?)", id, pd.id, t)] : []), conta1('contas')]); }
      catch (e) { if (/UNIQUE/i.test(e.message)) nega(409, 'Esse apelido já tem dono'); throw e; } return { token: await sessao(id), codigo: cod, apelido: a, convidado: !!pd };
    },
    async entrar(q, ip) { if (limite && !(await limite('entrar:' + ip))) nega(429, 'Muitas tentativas. Espere um minuto'); const c = limpaCodigo(q.codigo), l = c.length === 16 && await um('SELECT id, apelido FROM contas WHERE codigo = ?', await resumo(c)); if (!l) nega(403, 'Código secreto errado'); return { token: await sessao(l.id), apelido: l.apelido }; },
  };
  const DONO = {
    async eu(q, c) { const camp = campLimpa(q.camp), a = c.camp, n = { fases: Math.max(a.fases || 0, camp.fases), rei: !!a.rei || camp.rei, sp: [...new Set([...(a.sp || []), ...camp.sp])], reg: [...new Set([...(a.reg || []), ...camp.reg])] }; if (JSON.stringify(n) !== JSON.stringify(a)) await faz('UPDATE contas SET camp = ? WHERE id = ?', JSON.stringify(n), c.id).run(); const n0 = await um('SELECT ninho, dados FROM vilas WHERE conta = ?', c.id), v0 = JSON.parse(n0.dados), t = agora(); VR.avanca(v0, t); await chegada(c, VR.ninho(v0).lv); const premios = await abrePremios(c.id), l = await um('SELECT dados, escudo FROM vilas WHERE conta = ?', c.id), v = JSON.parse(l.dados), pd = await um("SELECT COUNT(*) AS n FROM amigos WHERE para = ? AND estado = 'pede'", c.id); VR.avanca(v, t); return { apelido: c.apelido, vila: devolve(v), escudo: l.escudo, modo: RITMO.modo, palavra: entrada, premios, pedidos: pd.n, agora: t }; },
    async acoes(q, c) {
      if (typeof q.lote !== 'string' || !/^[a-z0-9]{6,24}$/.test(q.lote) || !Array.isArray(q.lista) || q.lista.length > 60) nega(400, 'Pedido inválido'); const C = liberado(c.camp);
      const { v, r } = await muda(c.id, v => { let nao = 0; const t = agora(); VR.avanca(v, t); v.vistos = v.vistos || []; if (v.vistos.includes(q.lote)) return 0; for (const a of q.lista) if (!a || !propria(ACAO, a.k0) || !ACAO[a.k0](v, a, t, C)) nao++; v.vistos = [...v.vistos.slice(-19), q.lote]; return nao; }); return { vila: devolve(v), recusadas: r, agora: agora() };
    },
    async rivais(q, c) {
      // todo mundo que tem conta aparece: primeiro quem está sem escudo e perto do nível, depois os outros. O escudo só impede o ataque, não esconde a pessoa
      const t = agora(), m = await um('SELECT ninho, escudo FROM vilas WHERE conta = ?', c.id), L = await todos('SELECT c.id, c.apelido, v.ninho, v.escudo, json_extract(v.dados, \'$.cena\') AS cena FROM vilas v JOIN contas c ON c.id = v.conta WHERE v.conta <> ? ORDER BY v.escudo > ?, MAX(ABS(v.ninho - ?), 2), v.visto DESC LIMIT 60', c.id, t, m.ninho), F = await lacos(c.id); for (const l of L) l.k = (l.escudo > t ? 100 : 0) + Math.max(2, Math.abs(l.ninho - m.ninho)) + crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
      return { lista: L.sort((a, b) => a.k - b.k).slice(0, 20).map(l => ({ id: l.id, nome: l.apelido, n: l.ninho, cena: l.cena, escudo: l.escudo > t ? l.escudo : 0, laco: F[l.id] || '' })), escudo: m.escudo, agora: t };
    },
    async visita(q, c) { const l = typeof q.id === 'string' ? await um('SELECT c.id, c.apelido, v.dados, v.escudo FROM contas c JOIN vilas v ON v.conta = c.id WHERE c.id = ?', q.id) : typeof q.apelido === 'string' ? await um('SELECT c.id, c.apelido, v.dados, v.escudo FROM contas c JOIN vilas v ON v.conta = c.id WHERE c.chave = ?', chaveDe(q.apelido.slice(0, 40))) : null; if (!l) nega(404, 'Ninguém com esse apelido'); if (l.id === c.id) nega(400, 'Essa é a sua própria vila'); const v = JSON.parse(l.dados), t = agora(); VR.avanca(v, t); return { id: l.id, nome: l.apelido, n: VR.ninho(v).lv, cena: v.cena, vila: publica(v), escudo: l.escudo > t }; },
    async comeca(q, c) {
      const t = agora(), ids = Array.isArray(q.time) ? [...new Set(q.time)] : []; if (!ids.length || ids.length > 3) nega(400, 'Escolha de um a três dragões'); const m = JSON.parse((await um('SELECT dados FROM vilas WHERE conta = ?', c.id)).dados); VR.avanca(m, t); const L = VB.livres(m), time = ids.map(i => L.find(d => d.id === i)); if (time.some(d => !d)) nega(400, 'Um desses dragões não está livre');
      let w, nome, alvo; const robo = typeof q.alvo === 'string' && q.alvo.startsWith('robo:') && VB.RIVAIS.find(r => r.id === q.alvo.slice(5));
      if (robo) { w = VB.rival(robo.id); nome = robo.nome; alvo = q.alvo; } else if (q.amistoso === true) {
        const a = typeof q.alvo === 'string' && await amigo(c.id, q.alvo) ? await um('SELECT c.id, c.apelido, v.dados FROM contas c JOIN vilas v ON v.conta = c.id WHERE c.id = ?', q.alvo) : null; if (!a) nega(404, 'Só dá para fazer amistoso com amigos'); w = JSON.parse(a.dados); VR.avanca(w, t); w = publica(w); nome = a.apelido; alvo = a.id;
      } else {
        const a = typeof q.alvo === 'string' ? await um('SELECT c.id, c.apelido, v.dados, v.escudo FROM contas c JOIN vilas v ON v.conta = c.id WHERE c.id = ?', q.alvo) : null; if (!a || a.id === c.id) nega(404, 'Vila não encontrada'); let vinga = false;
        if (typeof q.vinga === 'string') { const r = await faz("UPDATE ataques SET vingou = 1 WHERE id = ? AND alvo = ? AND de = ? AND estado = 'fim' AND amigo = 0 AND est > 0 AND vingou = 0 AND t > ?", q.vinga, c.id, a.id, t - ON.revanche * 864e5).run(); if (!mudou(r)) nega(409, 'Essa revanche já foi usada'); vinga = true; }
        if (!vinga && a.escudo > t) nega(409, 'Essa vila está com o escudo ligado'); w = JSON.parse(a.dados); VR.avanca(w, t); w = publica(w); nome = a.apelido; alvo = a.id; await faz('UPDATE vilas SET escudo = 0 WHERE conta = ?', c.id).run(); // quem ataca outro jogador abre mão do próprio escudo
      }
      const al = VB.aliados(m, !!c.camp.rei), op = copia({ b: w.b, dr: w.dr, time: time.map(d => ({ sp: d.sp, lv: d.lv })), pe: { goblin: al.goblin, gking: al.gking }, peLv: al.lv, semente: crypto.getRandomValues(new Uint32Array(1))[0] % 1e9 }), id = sorteia(16);
      await db.batch([faz("UPDATE ataques SET estado = 'fim', est = 0, pct = 0, ouro = 0, ordens = NULL, meio = NULL WHERE de = ? AND estado = 'aberto'", c.id), faz("INSERT INTO ataques (id, de, alvo, op, estado, t, amigo) VALUES (?, ?, ?, ?, 'aberto', ?, ?)", id, c.id, alvo, JSON.stringify({ ...op, cena: w.cena }), t, !robo && q.amistoso === true ? 1 : 0)]); return { id, op, nome, n: VR.ninho(w).lv, cena: w.cena }; // ataque abandonado conta como derrota
    },
    async fim(q, c) {
      const a = typeof q.id === 'string' ? await um('SELECT * FROM ataques WHERE id = ? AND de = ?', q.id, c.id) : null; if (!a) nega(404, 'Ataque não encontrado'); const pronto = a => ({ est: a.est, pct: a.pct, ouro: a.ouro, repetido: true }); if (a.estado !== 'aberto') { if (a.ordens) return pronto(a); nega(409, 'Este ataque já foi encerrado'); }
      const t = agora(), chegou = a.chegou || t, ordens = a.ordens ? JSON.parse(a.ordens) : ordensLimpas(q.ordens), op = JSON.parse(a.op), p = ordens && chegou - a.t < ON.prazo * 6e4 ? a.meio ? confere(op, ordens, pedaco, JSON.parse(a.meio)) : confere(op, ordens, pedaco) : null;
      // as ordens valem como chegaram na primeira vez; o aparelho só pede para continuar. 'passo' impede dois pedidos juntos de andar duas vezes
      if (p && p.s) { await faz("UPDATE ataques SET meio = ?, ordens = ?, chegou = ?, passo = passo + 1 WHERE id = ? AND estado = 'aberto' AND passo = ?", JSON.stringify(p.s), JSON.stringify(ordens), chegou, a.id, a.passo).run(); return { falta: true, tique: p.s.tick }; }
      if (!p || p.tiques * VB.DT * 1000 > chegou - a.t + 4000) { await faz("UPDATE ataques SET estado = 'fim', est = 0, pct = 0, ouro = 0, ordens = NULL, meio = NULL WHERE id = ? AND estado = 'aberto'", a.id).run(); nega(422, 'O servidor não conseguiu confirmar este ataque'); } // a batalha não pode ter durado menos do que o relógio mostra
      if (a.amigo) { await db.batch([faz("UPDATE ataques SET estado = 'fim', est = ?, pct = ?, ouro = 0, ordens = ?, meio = NULL WHERE id = ? AND estado = 'aberto'", p.estrelas, p.pct, JSON.stringify(ordens), a.id), conta1('amistosos')]); return { est: p.estrelas, pct: p.pct, ouro: 0, cheio: true, amistoso: true, agora: t }; }
      const robo = a.alvo.startsWith('robo:'), sem = semana(t), jaDeu = await um('SELECT 1 AS ok FROM ataques WHERE de = ? AND alvo = ? AND pts > 0 AND t >= ?', c.id, a.alvo, hojeBR(t) * 864e5 + 3 * 36e5), n = VR.ninho(op).lv, aberto = " AND EXISTS (SELECT 1 FROM ataques WHERE id = ? AND estado = 'aberto')";
      const { v, r } = await muda(c.id, v => { VR.avanca(v, t); const id = robo ? a.alvo.slice(5) : '', g = VB.ganha(v, { id, n }, p, hojeBR(t)); if (!robo) { g.recorde = false; if (v.est) delete v.est['']; } g.pts = jaDeu || !g.cheio ? 0 : pontosDe(p.estrelas, n, VR.ninho(v).lv, robo); return g; }, aberto, [a.id], (marca, g) => { const dono = ' AND EXISTS (SELECT 1 FROM vilas WHERE conta = ? AND marca = ?)', L = [faz(`UPDATE ataques SET estado = 'fim', est = ?, pct = ?, ouro = ?, pts = ?, ordens = ?, meio = NULL WHERE id = ? AND estado = 'aberto'${dono}`, p.estrelas, p.pct, g.ouro, g.pts, JSON.stringify(ordens), a.id, c.id, marca), conta1(robo ? 'robos' : 'ataques')]; if (g.pts) L.push(faz(`INSERT INTO pontos (semana, conta, pts, t) SELECT ?, ?, ?, ? WHERE 1 = 1${dono} ON CONFLICT (semana, conta) DO UPDATE SET pts = pts + excluded.pts, t = excluded.t`, sem, c.id, g.pts, t, c.id, marca)); if (!robo && p.estrelas) L.push(faz(`UPDATE vilas SET escudo = MAX(escudo, ?) WHERE conta = ?${dono}`, t + ON.escudo[p.estrelas] * VR.hora(), a.alvo, c.id, marca)); return L; });
      await faz('DELETE FROM ataques WHERE t < ? AND (de = ? OR alvo = ?)', t - ON.guarda * 864e5, c.id, c.id).run(); return { est: p.estrelas, pct: p.pct, ouro: r.ouro, cheio: r.cheio, recorde: !!r.recorde, pts: r.pts, vila: devolve(v), agora: t };
    },
    async desarma(q, c) { await faz('UPDATE vilas SET escudo = 0 WHERE conta = ?', c.id).run(); return { ok: true }; }, // desligar o próprio escudo, para os amigos poderem atacar
    async registro(q, c) { const t = agora(), L = await todos("SELECT a.id, a.de, a.est, a.pct, a.vingou, a.amigo, a.t, c.apelido FROM ataques a JOIN contas c ON c.id = a.de WHERE a.alvo = ? AND a.estado = 'fim' AND a.ordens IS NOT NULL ORDER BY a.t DESC LIMIT 20", c.id); return { agora: t, lista: L.map(a => ({ id: a.id, de: a.de, nome: a.apelido, est: a.est, pct: a.pct, t: a.t, amistoso: !!a.amigo, revanche: !a.amigo && a.est > 0 && !a.vingou && a.t > t - ON.revanche * 864e5 })) }; },
    async replay(q, c) { const a = typeof q.id === 'string' ? await um("SELECT a.op, a.ordens, c.apelido FROM ataques a JOIN contas c ON c.id = a.de WHERE a.id = ? AND (a.alvo = ? OR a.de = ?) AND a.ordens IS NOT NULL", q.id, c.id, c.id) : null; if (!a) nega(404, 'Esse replay não existe mais'); return { nome: a.apelido, op: JSON.parse(a.op), ordens: JSON.parse(a.ordens) }; },
    async ranking(q, c) {
      const t = agora(), s = semana(t), F = await lacos(c.id), B = 'SELECT c.id, c.apelido, v.ninho, p.pts, p.t FROM pontos p JOIN contas c ON c.id = p.conta JOIN vilas v ON v.conta = p.conta WHERE p.semana = ?', L = await todos('SELECT c.id, c.apelido, v.ninho, COALESCE(p.pts, 0) AS pts FROM contas c JOIN vilas v ON v.conta = c.id LEFT JOIN pontos p ON p.conta = c.id AND p.semana = ? ORDER BY COALESCE(p.pts, 0) DESC, p.t, v.ninho DESC, c.criada LIMIT 50', s), m = await um('SELECT pts, t FROM pontos WHERE semana = ? AND conta = ?', s, c.id), a = await um('SELECT COUNT(*) AS n FROM pontos WHERE semana = ? AND (pts > ? OR pts = ? AND t < ?)', s, m ? m.pts : 0, m ? m.pts : 0, m ? m.t : 0), g = await um(B + ' ORDER BY p.pts DESC, p.t LIMIT 1', s - 1), linha = l => ({ id: l.id, nome: l.apelido, n: l.ninho, pts: l.pts, liga: liga(l.pts), eu: l.id === c.id, laco: F[l.id] || '' });
      return { lista: L.map(linha), eu: { pts: m ? m.pts : 0, liga: liga(m ? m.pts : 0), lugar: m ? a.n + 1 : 0 }, passada: g ? g.apelido : '', acaba: fimSemana(t), agora: t };
    },
    async amigos(q, c) { const s = semana(agora()), L = await todos("SELECT c.id, c.apelido, v.ninho, v.escudo, a.estado, a.de, COALESCE(p.pts, 0) AS pts FROM amigos a JOIN contas c ON c.id = CASE WHEN a.de = ? THEN a.para ELSE a.de END JOIN vilas v ON v.conta = c.id LEFT JOIN pontos p ON p.conta = c.id AND p.semana = ? WHERE a.de = ? OR a.para = ? ORDER BY pts DESC, c.apelido", c.id, s, c.id, c.id), o = l => ({ id: l.id, nome: l.apelido, n: l.ninho, pts: l.pts, liga: liga(l.pts) }); return { lista: L.filter(l => l.estado === 'sim').map(l => ({ ...o(l), escudo: l.escudo })), pedidos: L.filter(l => l.estado === 'pede' && l.de !== c.id).map(o), enviados: L.filter(l => ['pede', 'nao'].includes(l.estado) && l.de === c.id).map(l => ({ id: l.id, nome: l.apelido })), agora: agora() }; }, // quem pediu não fica sabendo da recusa
    async convida(q, c) {
      const p = typeof q.apelido === 'string' ? await um('SELECT id FROM contas WHERE chave = ?', chaveDe(q.apelido.slice(0, 40))) : null; if (!p) nega(404, 'Ninguém com esse apelido'); if (p.id === c.id) nega(400, 'Esse é o seu próprio apelido'); const j = await um('SELECT de, estado FROM amigos WHERE de = ? AND para = ? OR de = ? AND para = ?', c.id, p.id, p.id, c.id), t = agora();
      if (j && j.estado === 'sim') nega(409, 'Vocês já são amigos'); if (j && j.de === c.id) return { ok: true }; const n = await um("SELECT COUNT(*) AS n FROM amigos WHERE de = ? OR para = ? AND estado = 'sim'", c.id, c.id); if (n.n >= ON.amigos) nega(409, `O máximo é de ${ON.amigos} amigos`);
      if (j) { await faz("UPDATE amigos SET estado = 'sim', t = ? WHERE de = ? AND para = ?", t, p.id, c.id).run(); return { ok: true, amigos: true }; } await faz("INSERT OR IGNORE INTO amigos (de, para, estado, t) VALUES (?, ?, 'pede', ?)", c.id, p.id, t).run(); return { ok: true }; // quem recusou pode chamar depois; se os dois chamarem, já viram amigos
    },
    async responde(q, c) { if (typeof q.id !== 'string') nega(400, 'Pedido inválido'); if (q.sim === true) { const n = await um("SELECT COUNT(*) AS n FROM amigos WHERE de = ? OR para = ? AND estado = 'sim'", c.id, c.id); if (n.n >= ON.amigos) nega(409, `O máximo é de ${ON.amigos} amigos`); } const r = await faz("UPDATE amigos SET estado = ?, t = ? WHERE de = ? AND para = ? AND estado = 'pede'", q.sim === true ? 'sim' : 'nao', agora(), q.id, c.id).run(); if (!mudou(r)) nega(404, 'Esse pedido não existe mais'); return { ok: true }; },
    async desfaz(q, c) { if (typeof q.id !== 'string') nega(400, 'Pedido inválido'); await db.batch([faz("UPDATE amigos SET estado = 'fora' WHERE de = ? AND para = ? AND estado = 'nao'", c.id, q.id), faz("DELETE FROM amigos WHERE de = ? AND para = ? AND estado IN ('pede', 'sim') OR de = ? AND para = ? AND estado = 'sim'", c.id, q.id, q.id, c.id)]); return { ok: true }; },
    async codigo(q, c) { const cod = novoCodigo(); await db.batch([faz('UPDATE contas SET codigo = ? WHERE id = ?', await resumo(limpaCodigo(cod)), c.id), faz('DELETE FROM sessoes WHERE conta = ? AND token <> ?', c.id, c.token)]); return { codigo: cod }; }, // código novo: o antigo e os outros aparelhos deixam de valer
    async sair(q, c) { await faz('DELETE FROM sessoes WHERE token = ?', c.token).run(); return { ok: true }; },
    async apagar(q, c) { if (typeof q.apelido !== 'string' || chaveDe(q.apelido.slice(0, 40)) !== chaveDe(c.apelido)) nega(400, 'Escreva o seu apelido para confirmar'); await db.batch([faz('DELETE FROM ataques WHERE de = ? OR alvo = ?', c.id, c.id), faz('DELETE FROM sessoes WHERE conta = ?', c.id), faz('DELETE FROM pontos WHERE conta = ?', c.id), faz('DELETE FROM amigos WHERE de = ? OR para = ?', c.id, c.id), faz('DELETE FROM premios WHERE conta = ?', c.id), faz('UPDATE contas SET padrinho = NULL WHERE padrinho = ?', c.id), faz('DELETE FROM vilas WHERE conta = ?', c.id), faz('DELETE FROM contas WHERE id = ?', c.id)]); return { ok: true }; },
  };
  // rota: nome do pedido; token: segredo do aparelho; corpo: texto JSON. Devolve [status, resposta]
  return async function responde({ rota, token = '', corpo = '', ip = '' }) {
    try {
      if (corpo.length > 120000) nega(413, 'Pedido grande demais'); let q = {}; if (corpo) try { q = obj(JSON.parse(corpo)); } catch (e) { nega(400, 'Pedido inválido'); }
      if (propria(LIVRE, rota)) return [200, await LIVRE[rota](q, ip)]; if (!propria(DONO, rota)) nega(404, 'Não existe');
      const h = /^[A-Z0-9]{32}$/.test(token) ? await resumo(token) : '', c = h && await um('SELECT c.id, c.apelido, c.camp, c.criada, c.padrinho, c.convpago FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.token = ?', h); if (!c) nega(401, 'Entre de novo na sua conta'); if (limite && !(await limite('uso:' + c.id))) nega(429, 'Devagar! Espere um minuto');
      return [200, await DONO[rota](q, { ...c, camp: JSON.parse(c.camp), token: h })];
    } catch (e) { if (e instanceof Erro) return [e.status, { erro: e.message }]; console.error(rota, e); return [500, { erro: 'O servidor tropeçou. Tente de novo' }]; }
  };
}
module.exports = { criaApi, confere, ordensLimpas, RITMO, VR, VB };
